import { Server as HttpServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';

interface ConnectedClient {
  userId: string;
  ws: WebSocket;
}

let wss: WebSocketServer | null = null;
const connectedClients = new Map<string, WebSocket>();

export function setupWebSocket(server: HttpServer) {
  wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws: WebSocket) => {
    let clientUserId: string | null = null;

    ws.on('message', (message: string) => {
      try {
        const data = JSON.parse(message.toString());

        switch (data.type) {
          case 'IDENTIFY':
            clientUserId = data.userId;
            if (clientUserId) {
              connectedClients.set(clientUserId, ws);
              // Broadcast online status to all
              broadcast({
                type: 'USER_ONLINE',
                userId: clientUserId,
              });
            }
            break;

          case 'CHAT_MESSAGE':
            // Send to recipient if online
            if (data.recipientId) {
              const recipientWs = connectedClients.get(data.recipientId);
              if (recipientWs && recipientWs.readyState === WebSocket.OPEN) {
                recipientWs.send(
                  JSON.stringify({
                    type: 'NEW_CHAT_MESSAGE',
                    message: data.message,
                  })
                );
              }
            }
            break;

          case 'TYPING':
            if (data.recipientId) {
              const recipientWs = connectedClients.get(data.recipientId);
              if (recipientWs && recipientWs.readyState === WebSocket.OPEN) {
                recipientWs.send(
                  JSON.stringify({
                    type: 'TYPING_STATUS',
                    senderId: clientUserId,
                    isTyping: data.isTyping,
                  })
                );
              }
            }
            break;

          case 'CALL_OFFER':
          case 'CALL_ANSWER':
          case 'CALL_ICE_CANDIDATE':
          case 'CALL_REJECT':
          case 'CALL_END':
            if (data.targetUserId) {
              const targetWs = connectedClients.get(data.targetUserId);
              if (targetWs && targetWs.readyState === WebSocket.OPEN) {
                targetWs.send(
                  JSON.stringify({
                    type: data.type,
                    senderId: clientUserId,
                    payload: data.payload,
                    callSession: data.callSession,
                  })
                );
              }
            }
            break;

          default:
            break;
        }
      } catch (err) {
        console.error('WebSocket message parsing error:', err);
      }
    });

    ws.on('close', () => {
      if (clientUserId) {
        connectedClients.delete(clientUserId);
        broadcast({
          type: 'USER_OFFLINE',
          userId: clientUserId,
        });
      }
    });
  });
}

export function broadcast(data: any) {
  if (!wss) return;
  const payload = JSON.stringify(data);
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  });
}

export function sendToUser(userId: string, data: any) {
  const ws = connectedClients.get(userId);
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(data));
  }
}
