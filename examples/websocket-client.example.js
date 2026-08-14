/**
 * Client-side example for WebSocket Teleconsultation
 * 
 * This example shows how to:
 * 1. Connect to the teleconsultation WebSocket
 * 2. Send/receive messages
 * 3. Setup WebRTC for audio/video
 * 4. Handle real-time events
 */

// Include Socket.IO client
// <script src="https://cdn.socket.io/4.5.4/socket.io.min.js"></script>

class TeleconsultationClient {
  constructor(serverUrl, consultationId, userId, userRole) {
    this.socket = io(serverUrl);
    this.consultationId = consultationId;
    this.userId = userId;
    this.userRole = userRole;
    this.peerConnections = {};
    this.localStream = null;
    this.remoteStreams = {};
    this.messageHistory = [];

    this.initializeSocketEvents();
  }

  /**
   * Initialize Socket.IO event listeners
   */
  initializeSocketEvents() {
    // Connect event
    this.socket.on('connect', () => {
      console.log('✅ Connected to teleconsultation server');
      this.joinConsultation();
    });

    // Join consultation
    this.socket.on('user-joined', (data) => {
      console.log(`👤 ${data.userRole} joined (Total: ${data.totalParticipants})`);
      this.onUserJoined(data);
    });

    // Receive chat message
    this.socket.on('receive-message', (data) => {
      console.log(`💬 ${data.senderName}: ${data.message}`);
      this.messageHistory.push(data);
      this.onMessageReceived(data);
    });

    // WebRTC offer
    this.socket.on('receive-offer', (data) => {
      console.log(`📨 Received WebRTC offer from ${data.from}`);
      this.handleReceiveOffer(data);
    });

    // WebRTC answer
    this.socket.on('receive-answer', (data) => {
      console.log(`📨 Received WebRTC answer from ${data.from}`);
      this.handleReceiveAnswer(data);
    });

    // ICE candidate
    this.socket.on('receive-ice-candidate', (data) => {
      this.handleIceCandidate(data);
    });

    // File shared
    this.socket.on('file-shared', (data) => {
      console.log(`📁 File received: ${data.fileName} from ${data.senderName}`);
      this.onFileReceived(data);
    });

    // User left
    this.socket.on('user-left', (data) => {
      console.log(`👤 User left consultation (Remaining: ${data.remainingParticipants})`);
      this.onUserLeft(data);
    });

    // Disconnect
    this.socket.on('disconnect', () => {
      console.log('❌ Disconnected from server');
    });
  }

  /**
   * Join consultation room
   */
  joinConsultation() {
    this.socket.emit('join-consultation', {
      consultationId: this.consultationId,
      userId: this.userId,
      userRole: this.userRole,
    });
  }

  /**
   * Send chat message
   */
  sendMessage(message) {
    this.socket.emit('send-message', {
      consultationId: this.consultationId,
      message,
      senderId: this.userId,
      senderName: this.userRole === 'DOCTOR' ? 'Dr. ' + this.userId : this.userId,
    });
  }

  /**
   * Start local media stream
   */
  async startLocalMedia(videoElement) {
    try {
      const constraints = {
        audio: true,
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      };

      this.localStream = await navigator.mediaDevices.getUserMedia(constraints);
      videoElement.srcObject = this.localStream;

      console.log('✅ Local media started');

      // Send WebRTC offer
      this.sendWebRTCOffer();
    } catch (error) {
      console.error('❌ Failed to get local media:', error);
    }
  }

  /**
   * Stop local media
   */
  stopLocalMedia() {
    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => track.stop());
      this.localStream = null;
    }
  }

  /**
   * Send WebRTC offer
   */
  async sendWebRTCOffer() {
    try {
      if (!this.localStream) {
        console.error('No local stream available');
        return;
      }

      const peerConnection = new RTCPeerConnection({
        iceServers: [{ urls: ['stun:stun.l.google.com:19302'] }],
      });

      // Add local stream tracks
      this.localStream.getTracks().forEach((track) => {
        peerConnection.addTrack(track, this.localStream);
      });

      // Handle remote stream
      peerConnection.ontrack = (event) => {
        console.log('📹 Remote track received:', event.track.kind);
        this.remoteStreams[event.streams[0].id] = event.streams[0];
        this.onRemoteStreamReceived(event.streams[0]);
      };

      // Handle ICE candidates
      peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
          this.socket.emit('ice-candidate', {
            consultationId: this.consultationId,
            candidate: event.candidate,
            from: this.userId,
          });
        }
      };

      // Create and send offer
      const offer = await peerConnection.createOffer();
      await peerConnection.setLocalDescription(offer);

      this.socket.emit('offer', {
        consultationId: this.consultationId,
        offer,
        from: this.userId,
      });

      this.peerConnections[this.consultationId] = peerConnection;
    } catch (error) {
      console.error('❌ Failed to send WebRTC offer:', error);
    }
  }

  /**
   * Handle received WebRTC offer
   */
  async handleReceiveOffer(data) {
    try {
      const peerConnection = new RTCPeerConnection({
        iceServers: [{ urls: ['stun:stun.l.google.com:19302'] }],
      });

      // Add local stream
      if (this.localStream) {
        this.localStream.getTracks().forEach((track) => {
          peerConnection.addTrack(track, this.localStream);
        });
      }

      // Set remote description
      await peerConnection.setRemoteDescription(
        new RTCSessionDescription(data.offer)
      );

      // Handle remote stream
      peerConnection.ontrack = (event) => {
        this.remoteStreams[event.streams[0].id] = event.streams[0];
        this.onRemoteStreamReceived(event.streams[0]);
      };

      // Handle ICE candidates
      peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
          this.socket.emit('ice-candidate', {
            consultationId: this.consultationId,
            candidate: event.candidate,
            from: this.userId,
          });
        }
      };

      // Create and send answer
      const answer = await peerConnection.createAnswer();
      await peerConnection.setLocalDescription(answer);

      this.socket.emit('answer', {
        consultationId: this.consultationId,
        answer,
        from: this.userId,
      });

      this.peerConnections[this.consultationId] = peerConnection;
    } catch (error) {
      console.error('❌ Failed to handle offer:', error);
    }
  }

  /**
   * Handle received WebRTC answer
   */
  async handleReceiveAnswer(data) {
    try {
      const peerConnection = this.peerConnections[this.consultationId];
      if (peerConnection) {
        await peerConnection.setRemoteDescription(
          new RTCSessionDescription(data.answer)
        );
        console.log('✅ WebRTC answer processed');
      }
    } catch (error) {
      console.error('❌ Failed to handle answer:', error);
    }
  }

  /**
   * Handle ICE candidate
   */
  async handleIceCandidate(data) {
    try {
      const peerConnection = this.peerConnections[this.consultationId];
      if (peerConnection && data.candidate) {
        await peerConnection.addIceCandidate(
          new RTCIceCandidate(data.candidate)
        );
      }
    } catch (error) {
      console.error('❌ Failed to add ICE candidate:', error);
    }
  }

  /**
   * Share file during consultation
   */
  shareFile(fileName, fileData) {
    this.socket.emit('share-file', {
      consultationId: this.consultationId,
      fileName,
      fileData,
      senderId: this.userId,
      senderName: this.userRole === 'DOCTOR' ? 'Dr. ' + this.userId : this.userId,
    });
  }

  /**
   * Leave consultation
   */
  leaveConsultation() {
    this.stopLocalMedia();

    // Close peer connections
    Object.values(this.peerConnections).forEach((pc) => pc.close());

    // Emit leave event
    this.socket.emit('leave-consultation', {
      consultationId: this.consultationId,
      userId: this.userId,
    });
  }

  /**
   * Callbacks (override in your implementation)
   */
  onUserJoined(data) {
    // Override this method
  }

  onMessageReceived(data) {
    // Override this method
  }

  onRemoteStreamReceived(stream) {
    // Override this method
  }

  onFileReceived(data) {
    // Override this method
  }

  onUserLeft(data) {
    // Override this method
  }
}

// Export for use in browsers
if (typeof module !== 'undefined' && module.exports) {
  module.exports = TeleconsultationClient;
}
