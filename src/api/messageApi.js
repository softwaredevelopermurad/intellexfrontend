import client from "./client";

export const messageApi = {
  channels: () => client.get("/messages/channels"),
  channelMessages: (channel, params) => client.get(`/messages/channels/${channel}`, { params }),
  sendToChannel: (channel, text) => client.post(`/messages/channels/${channel}`, { text }),

  sendRequest: (userId) => client.post("/messages/requests", { userId }),
  requests: () => client.get("/messages/requests"),
  respond: (id, accept) => client.patch(`/messages/requests/${id}`, { accept }),

  conversations: () => client.get("/messages/conversations"),
  conversationMessages: (id, params) => client.get(`/messages/conversations/${id}`, { params }),
  sendDirect: (id, text) => client.post(`/messages/conversations/${id}`, { text }),

  remove: (id) => client.delete(`/messages/${id}`),
};