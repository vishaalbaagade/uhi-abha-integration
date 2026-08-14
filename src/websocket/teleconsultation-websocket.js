/**
 * WebSocket Handler for Real-time Teleconsultation
 * 
 * Handles:
 * - Real-time chat during consultation
 * - Video/Audio signaling
 * - File sharing
 * - Participant status updates
 */

const logger = require('../logger');

class TeleconsultationWebSocketHandler {
  constructor(io) {
    this.io = io;
    this.consultationRooms = {}; // Store room data
    this.setupEvents();
  }

  setupEvents() {
    this.io.on('connection', (socket) => {
      logger.info(`WebSocket connected: ${socket.id}`);

      // User joins consultation
      socket.on('join-consultation', (data) => {
        this.handleJoinConsultation(socket, data);
      });

      // User sends chat message
      socket.on('send-message', (data) => {
        this.handleSendMessage(socket, data);
      });

      // WebRTC signaling
      socket.on('offer', (data) => {
        this.handleOffer(socket, data);
      });

      socket.on('answer', (data) => {
        this.handleAnswer(socket, data);
      });

      socket.on('ice-candidate', (data) => {
        this.handleIceCandidate(socket, data);
      });

      // File sharing
      socket.on('share-file', (data) => {
        this.handleFileShare(socket, data);
      });

      // Participant left
      socket.on('leave-consultation', (data) => {
        this.handleLeaveConsultation(socket, data);
      });

      socket.on('disconnect', () => {
        logger.info(`WebSocket disconnected: ${socket.id}`);
      });
    });
  }

  handleJoinConsultation(socket, data) {
    const { consultationId, userId, userRole } = data;

    logger.info(
      `${userRole} joined consultation: ${consultationId} (Socket: ${socket.id})`
    );

    // Create room if doesn't exist
    if (!this.consultationRooms[consultationId]) {
      this.consultationRooms[consultationId] = {
        consultationId,
        participants: [],
        messages: [],
        createdAt: new Date(),
      };
    }

    // Add participant to room
    this.consultationRooms[consultationId].participants.push({
      userId,
      userRole,
      socketId: socket.id,
      joinedAt: new Date(),
    });

    // Join socket to room
    socket.join(consultationId);

    // Notify others
    this.io.to(consultationId).emit('user-joined', {
      userId,
      userRole,
      timestamp: new Date(),
      totalParticipants: this.consultationRooms[consultationId].participants
        .length,
    });

    logger.info(
      `Participants in ${consultationId}: ${this.consultationRooms[consultationId].participants.length}`
    );
  }

  handleSendMessage(socket, data) {
    const { consultationId, message, senderId, senderName } = data;

    const messageData = {
      senderId,
      senderName,
      message,
      timestamp: new Date(),
      messageId: Date.now() + Math.random(),
    };

    // Store message
    if (this.consultationRooms[consultationId]) {
      this.consultationRooms[consultationId].messages.push(messageData);
    }

    // Broadcast to all participants
    this.io.to(consultationId).emit('receive-message', messageData);

    logger.debug(
      `Message in ${consultationId}: ${senderName} - ${message.substring(0, 50)}...`
    );
  }

  handleOffer(socket, data) {
    const { consultationId, offer, from } = data;

    logger.debug(`WebRTC Offer in ${consultationId} from ${from}`);

    // Send offer to other participant
    socket.broadcast.to(consultationId).emit('receive-offer', {
      offer,
      from,
    });
  }

  handleAnswer(socket, data) {
    const { consultationId, answer, from } = data;

    logger.debug(`WebRTC Answer in ${consultationId} from ${from}`);

    // Send answer to other participant
    socket.broadcast.to(consultationId).emit('receive-answer', {
      answer,
      from,
    });
  }

  handleIceCandidate(socket, data) {
    const { consultationId, candidate, from } = data;

    logger.debug(`ICE Candidate in ${consultationId} from ${from}`);

    // Send ICE candidate to other participant
    socket.broadcast.to(consultationId).emit('receive-ice-candidate', {
      candidate,
      from,
    });
  }

  handleFileShare(socket, data) {
    const { consultationId, fileName, fileData, senderId, senderName } = data;

    logger.info(
      `File shared in ${consultationId}: ${fileName} by ${senderName}`
    );

    // Broadcast file to all participants
    this.io.to(consultationId).emit('file-shared', {
      fileName,
      fileData,
      senderId,
      senderName,
      timestamp: new Date(),
    });
  }

  handleLeaveConsultation(socket, data) {
    const { consultationId, userId } = data;

    logger.info(`User left consultation: ${consultationId}`);

    // Remove participant from room
    if (this.consultationRooms[consultationId]) {
      this.consultationRooms[consultationId].participants = this.consultationRooms[
        consultationId
      ].participants.filter((p) => p.userId !== userId);

      // Notify others
      this.io.to(consultationId).emit('user-left', {
        userId,
        timestamp: new Date(),
        remainingParticipants: this.consultationRooms[consultationId]
          .participants.length,
      });
    }

    // Leave socket room
    socket.leave(consultationId);
  }

  /**
   * Get room data for a consultation
   */
  getRoomData(consultationId) {
    return this.consultationRooms[consultationId];
  }
}

module.exports = TeleconsultationWebSocketHandler;
