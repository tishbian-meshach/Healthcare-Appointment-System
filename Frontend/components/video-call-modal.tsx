'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { X, Video, VideoOff, Mic, MicOff, PhoneOff } from 'lucide-react'
import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'

interface VideoCallModalProps {
  videoCallId: string
  onClose: () => void
  participantName: string
  isDoctor?: boolean
}

export default function VideoCallModal({
  videoCallId,
  onClose,
  participantName,
  isDoctor = false
}: VideoCallModalProps) {
  const [isConnected, setIsConnected] = useState(false)
  const [isVideoEnabled, setIsVideoEnabled] = useState(true)
  const [isAudioEnabled, setIsAudioEnabled] = useState(true)
  const [wsConnected, setWsConnected] = useState(false)

  const localVideoRef = useRef<HTMLVideoElement>(null)
  const remoteVideoRef = useRef<HTMLVideoElement>(null)
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null)
  const localStreamRef = useRef<MediaStream | null>(null)
  const stompClientRef = useRef<Client | null>(null)

  useEffect(() => {
    initializeCall()
    return () => {
      cleanup()
    }
  }, [videoCallId])

  const initializeCall = async () => {
    await initializeWebRTC()
    initializeWebSocket()
  }

  const initializeWebRTC = async () => {
    try {
      // Get user media
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      })

      localStreamRef.current = stream

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream
      }

      // Create peer connection
      const configuration = {
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' }
        ]
      }

      peerConnectionRef.current = new RTCPeerConnection(configuration)

      // Add local stream tracks to peer connection
      stream.getTracks().forEach(track => {
        peerConnectionRef.current!.addTrack(track, stream)
      })

      // Handle remote stream
      peerConnectionRef.current.ontrack = (event) => {
        if (remoteVideoRef.current && event.streams[0]) {
          remoteVideoRef.current.srcObject = event.streams[0]
          setIsConnected(true)
        }
      }

      // Handle ICE candidates
      peerConnectionRef.current.onicecandidate = (event) => {
        if (event.candidate && stompClientRef.current) {
          stompClientRef.current.publish({
            destination: `/app/call/${videoCallId}/ice-candidate`,
            body: JSON.stringify({
              candidate: event.candidate
            })
          })
        }
      }

    } catch (err) {
      console.error('Failed to initialize WebRTC:', err)
    }
  }

  const initializeWebSocket = () => {
    try {
      const socket = new SockJS('http://localhost:8085/ws')
      const stompClient = new Client({
        webSocketFactory: () => socket,
        debug: (str) => console.log('STOMP:', str),
        reconnectDelay: 0,
        heartbeatIncoming: 4000,
        heartbeatOutgoing: 4000,
      })

      stompClient.onConnect = () => {
        console.log('Connected to WebSocket')
        setWsConnected(true)

        // Subscribe to call room
        stompClient.subscribe(`/topic/call/${videoCallId}`, (message) => {
          const data = JSON.parse(message.body)
          handleSignalingMessage(data)
        })

        // Join the call
        stompClient.publish({
          destination: `/app/call/${videoCallId}/join`,
          body: JSON.stringify({
            userId: 'user-' + Date.now(), // Simple user ID
            userType: isDoctor ? 'DOCTOR' : 'PATIENT'
          })
        })

        // For doctor: wait for patient to join before creating offer
        // For patient: wait for offer
        if (isDoctor) {
          console.log('Doctor joined, waiting for patient...')
        } else {
          console.log('Patient joined, waiting for doctor offer...')
        }
      }

      stompClient.onStompError = (frame) => {
        console.error('STOMP error:', frame)
        setWsConnected(false)
      }

      stompClient.onWebSocketClose = () => {
        console.log('WebSocket connection closed')
        setWsConnected(false)
      }

      stompClient.activate()
      stompClientRef.current = stompClient

    } catch (err) {
      console.error('Failed to initialize WebSocket:', err)
    }
  }

  const handleSignalingMessage = async (message: any) => {
    console.log('Received signaling message:', message)

    switch (message.type) {
      case 'user-joined':
        // When doctor receives patient joined, create offer
        if (isDoctor && message.userType === 'PATIENT') {
          console.log('Patient joined, doctor creating offer...')
          setTimeout(() => createOffer(), 500) // Small delay to ensure everything is ready
        } else if (!isDoctor && message.userType === 'DOCTOR') {
          console.log('Doctor joined, patient waiting for offer...')
        }
        break

      case 'offer':
        // Patient receives offer and creates answer
        if (!isDoctor) {
          console.log('Patient received offer, creating answer...')
          await handleOffer(message.offer)
        }
        break

      case 'answer':
        // Doctor receives answer
        if (isDoctor) {
          console.log('Doctor received answer, connection established...')
          await handleAnswer(message.answer)
        }
        break

      case 'ice-candidate':
        if (peerConnectionRef.current) {
          try {
            await peerConnectionRef.current.addIceCandidate(new RTCIceCandidate(message.candidate))
          } catch (err) {
            console.error('Error adding ICE candidate:', err)
          }
        }
        break

      case 'user-left':
        setIsConnected(false)
        break
    }
  }

  const createOffer = async () => {
    if (!peerConnectionRef.current) return

    try {
      const offer = await peerConnectionRef.current.createOffer()
      await peerConnectionRef.current.setLocalDescription(offer)

      if (stompClientRef.current) {
        stompClientRef.current.publish({
          destination: `/app/call/${videoCallId}/offer`,
          body: JSON.stringify({
            offer: offer
          })
        })
      }
    } catch (err) {
      console.error('Error creating offer:', err)
    }
  }

  const handleOffer = async (offer: RTCSessionDescriptionInit) => {
    if (!peerConnectionRef.current) return

    try {
      await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(offer))
      const answer = await peerConnectionRef.current.createAnswer()
      await peerConnectionRef.current.setLocalDescription(answer)

      if (stompClientRef.current) {
        stompClientRef.current.publish({
          destination: `/app/call/${videoCallId}/answer`,
          body: JSON.stringify({
            answer: answer
          })
        })
      }
    } catch (err) {
      console.error('Error handling offer:', err)
    }
  }

  const handleAnswer = async (answer: RTCSessionDescriptionInit) => {
    if (!peerConnectionRef.current) return

    try {
      await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(answer))
    } catch (err) {
      console.error('Error handling answer:', err)
    }
  }

  const toggleVideo = () => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0]
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled
        setIsVideoEnabled(videoTrack.enabled)
      }
    }
  }

  const toggleAudio = () => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0]
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled
        setIsAudioEnabled(audioTrack.enabled)
      }
    }
  }

  const endCall = () => {
    // Leave the call via WebSocket
    if (stompClientRef.current && wsConnected) {
      try {
        stompClientRef.current.publish({
          destination: `/app/call/${videoCallId}/leave`,
          body: JSON.stringify({
            userId: 'user-' + Date.now()
          })
        })
      } catch (wsError) {
        console.warn('Could not send leave message:', wsError)
      }
    }

    cleanup()
    onClose()
  }

  const cleanup = () => {
    // Stop local stream
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop())
    }

    // Close peer connection
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close()
      peerConnectionRef.current = null
    }

    // Disconnect WebSocket
    if (stompClientRef.current) {
      stompClientRef.current.deactivate()
      stompClientRef.current = null
    }

    setIsConnected(false)
    setWsConnected(false)
  }

  return (
    <div className="fixed inset-0 bg-black flex items-center justify-center z-50">
      {/* Video Container */}
      <div className="relative w-full h-full">
        {/* Remote Video (Full Screen) */}
        <div className="w-full h-full flex items-center justify-center bg-gray-900">
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            className="max-w-full max-h-full object-contain"
            style={{ display: isConnected ? 'block' : 'none' }}
          />
        </div>

        {/* Waiting Screen */}
        {!isConnected && (
          <div className="w-full h-full flex items-center justify-center bg-gray-900">
            <div className="text-center text-white">
              <Video className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <h3 className="text-xl font-semibold mb-2">
                {wsConnected ? 'Waiting for other participant...' : 'Connecting...'}
              </h3>
              <p className="text-gray-300">Video call ID: {videoCallId}</p>
              {wsConnected && (
                <p className="text-sm text-gray-400 mt-2">
                  Connected to signaling server
                </p>
              )}
            </div>
          </div>
        )}

        {/* Local Video (Picture-in-Picture) */}
        <div className="absolute top-4 right-4 w-64 h-48 bg-black rounded-lg overflow-hidden border-2 border-white shadow-lg">
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />
          {!isVideoEnabled && (
            <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
              <VideoOff className="w-10 h-10 text-white" />
            </div>
          )}
          <div className="absolute bottom-2 left-2 text-white text-xs bg-black/50 px-2 py-1 rounded">
            You
          </div>
        </div>

        {/* Controls */}
        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2">
          <div className="flex items-center gap-4 bg-black/50 backdrop-blur-sm rounded-full px-6 py-3">
            {/* Video Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleVideo}
              className={`rounded-full ${!isVideoEnabled ? 'bg-red-500 hover:bg-red-600' : 'hover:bg-white/20'}`}
            >
              {isVideoEnabled ? (
                <Video className="w-5 h-5 text-white" />
              ) : (
                <VideoOff className="w-5 h-5 text-white" />
              )}
            </Button>

            {/* Audio Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleAudio}
              className={`rounded-full ${!isAudioEnabled ? 'bg-red-500 hover:bg-red-600' : 'hover:bg-white/20'}`}
            >
              {isAudioEnabled ? (
                <Mic className="w-5 h-5 text-white" />
              ) : (
                <MicOff className="w-5 h-5 text-white" />
              )}
            </Button>

            {/* End Call */}
            <Button
              onClick={endCall}
              className="rounded-full bg-red-500 hover:bg-red-600 px-6"
            >
              <PhoneOff className="w-5 h-5 mr-2" />
              End Call
            </Button>
          </div>
        </div>

        {/* Close Button */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="absolute top-4 left-4 rounded-full bg-black/50 hover:bg-black/70"
        >
          <X className="w-5 h-5 text-white" />
        </Button>

        {/* Status Indicator */}
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2">
          <div className="bg-black/50 backdrop-blur-sm rounded-full px-4 py-2">
            <span className="text-white text-sm">
              {isConnected ? 'Connected' : 'Waiting for participant...'} • {participantName}
              {!wsConnected && (
                <span className="text-yellow-300 ml-2">• Connecting...</span>
              )}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}