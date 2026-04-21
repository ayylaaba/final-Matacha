'use client';

import React, { useState, useEffect, useRef, useContext } from "react";
import Peer from "peerjs";
import { GlobalContext } from "@/app/index";
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Phone, PhoneOff } from "lucide-react";
import Image from "next/image";

export default function VideoCallComponent (){

    const context = useContext(GlobalContext);
        if (!context) throw new Error("NotificationDisplay must be used within NotificationProvider");

    const { this_user, remoteUser, setremoteUser, socket } = context;

    const [call, setCall] = useState<any>(null);
    const localVideo = useRef(null);
    const remoteVideo = useRef(null);
    const [peer, setPeer] = useState(null);

    const localStreamRef = useRef<MediaStream | null>(null);
    const [isWaiting, setisWaiting] = useState(false);
    const [CallComming, setCallComming] = useState(false);
    const [alreadyInCall, setAlreadyInCall] = useState(false);
    const [callClosedByRemote, setcallClosedByRemote] = useState(false);

    // const [RemoteUser, setRemoteUser] = useState<any>(null);
    const [remoteinCall, setRemoteinCall] = useState(false);
    const [error, setError] = useState<any>(null);

    async function initMedia() {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            console.error("Media devices API not supported");
            throw new Error("Media devices API not supported");
        }

        console.log("Requesting media stream...");
        // Try to get video + audio
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        console.log("Media stream obtained successfully");

        localVideo.current.srcObject = stream;
        localStreamRef.current = stream;

        // Example: answer call with local stream
        call.answer(stream);

        call.on("stream", (remoteStream) => {
            console.log("Remote stream received");
            if (remoteVideo.current) remoteVideo.current.srcObject = remoteStream;
        });
    }

    useEffect(() => {
        const p = new Peer({
            host: "localhost",
            port: 443,
            path: "/peerjs",
        });

        setPeer(p);
            p.on("open", (id) => {
            console.log("My peer ID:", id);
            const token = localStorage.getItem("token");
            fetch(`/api/users/setpeerjsid/`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`,
                },
                body: JSON.stringify({
                    peerjsid: id
                })
            })
            .then((response) => {
                if (!response.ok) {
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }
            })
            .catch((error) => {
                console.error("❌ Fetch error:", error);
            });
        });

        p.on("call", (call) => {
            console.log("Incoming call from:", call.metadata);

            if (alreadyInCall) {
                console.log("You are already in a call. Rejecting incoming call.");
                call.close();
                setRemoteinCall(true);
                setTimeout(() => {
                    setRemoteinCall(false);
                }, 2500);
                socket.emit("remote-in-call", { from: this_user.id, to: call.metadata.id });
                return;
            }

            console.log("Setting incoming call", call);
            // setremoteUser(call.metadata);
            setCallComming(true);
            setCall(call);
        });

        p.on("disconnected", () => {
            console.log("Peer disconnected");
            // setAlreadyInCall(false);
        });

        return () => {
            p.destroy();
        };
    }, []);

    // useEffect(() => {
    //     if (!socket) return;

    //     console.log("state remoteUser changed:", remoteUser);
    //     const handleFriendDisconnected = ({ user_id } : {user_id: number}) => {
    //         console.log("Friend disconnected:", user_id);
    //         console.log("Current remote user:", remoteUser);
    //         if (remoteUser && alreadyInCall && remoteUser.id === user_id)
    //         {
    //             console.log("Remote user disconnected during call");
    //             setcallClosedByRemote(true);
    //             setTimeout(() => {
    //                 setcallClosedByRemote(false);
    //             }, 2500);
    //             if (localStreamRef.current) {
    //                 console.log("Stopping local stream tracks");
    //                 localStreamRef.current.getTracks().forEach(track => track.stop());
    //                 localStreamRef.current = null;
    //             }
    //             if (localVideo.current) localVideo.current.srcObject = null;
    //             setAlreadyInCall(false);
    //             if (call)
    //                 call.close();
    //             setCall(null);
    //             setremoteUser(null);
    //         }
    //     };
    
    //     socket.on("friend-disconnected", ({ user_id } : {user_id: number}) => {
    //         handleFriendDisconnected({ user_id });
    //     });

    //     return () => {
    //         socket.off("friend-disconnected", handleFriendDisconnected);
    //     };
    // }, [socket, remoteUser, alreadyInCall, call]);

    useEffect(() => {
        if (!socket) return;

        socket.on("call-rejected", () => {
            callRejectedByRemoteHandler();
        });

        socket.on("call-closed-by-remote", () => {
            callClosedByRemoteHandler();
        });

        socket.on("call-request-cancelled", () => {
            console.log("Call request cancelled by remote peer");
            if (call)
                call.close();
            setCall(null);
            setCallComming(false);
        });

        socket.on("remote-in-call", () => {
            console.log("The user you are trying to call is already in another call.");
            setisWaiting(false);
            if (localVideo.current) localVideo.current.srcObject = null;
            setAlreadyInCall(false);
            if (call)
                call.close();
            setCall(null);
            setremoteUser(null);
        });
    }, [socket]);

    const getUserPeerId = async ( userId: number) => {
        // Fetch the peerjsid of the user with the given userId from the backend
        try {
            const token = localStorage.getItem("token");
            const response = await fetch(`/api/users/${userId}`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                }
            });
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            const data = await response.json();
            return data.peerjsid;
        } catch (error) {
            console.error("❌ Fetch error:", error);
        }
    };

    const acceptCall = async () => {

        try {
            setCallComming(false);
            setAlreadyInCall(true);
            await initMedia();
            // navigator.mediaDevices.getUserMedia({ video: true, audio: true })
            // .then((stream) => {
            //     localVideo.current.srcObject = stream;
            //     localStreamRef.current = stream;
            //     call.answer(stream);
            //     call.on("stream", (remoteStream) => {
            //         remoteVideo.current.srcObject = remoteStream;
            //     });
            // });
            console.log("Call Accepted:", call.peer);
        } catch (error) {
            setAlreadyInCall(false);
            if (localStreamRef.current) {
                console.log("Stopping local stream tracks");
                localStreamRef.current.getTracks().forEach(track => track.stop());
                localStreamRef.current = null;
            }
            if (localVideo.current) localVideo.current.srcObject = null;
            if (call) call.close();
            setCall(null);
            setremoteUser(null);
            socket.emit("call-rejected", { from: this_user.id, to: call.metadata.id });
            if (error.name === "NotAllowedError") {
                setError("Camera or microphone permission access denied");
            } else if (error.name === "NotFoundError" || error.name === "DevicesNotFoundError") {
                setError("No camera or microphone found");
            } else if (error.name === "NotReadableError" || error.name === "TrackStartError") {
                setError("Device already in use by another application");
            } else if (error.name === "OverconstrainedError" || error.name === "ConstraintNotSatisfiedError") {
                setError("Constraints cannot be satisfied by available devices");
            } else if (error.name === "SecurityError") {
                setError("8: Security error (maybe in an insecure context)");
            } else if (error.name === "AbortError") {
                setError("9: Media device initialization aborted");
            } else {
                setError("10: Unknown error !");
            }
            setTimeout(() => {
                setError(null);
            }, 3000);
        }
    };

    const rejectCall = () => {
        console.log("Call Rejected:", call.peer);
        socket.emit("call-rejected", { from: this_user.id, to: call.metadata.id });
        if (call)
            call.close();
        else
            console.error("No call to reject");
        setCallComming(false);
    };

    const callRejectedByRemoteHandler = () => {
        console.log("Call rejected by remote peer");
        if (localStreamRef.current) {
            console.log("Stopping local stream tracks");
            localStreamRef.current.getTracks().forEach(track => track.stop());
            localStreamRef.current = null;
        }
        setisWaiting(false);
        setcallClosedByRemote(true);
        setTimeout(() => {
            setcallClosedByRemote(false);
        }, 2500);
        
        if (localVideo.current) localVideo.current.srcObject = null;
        setAlreadyInCall(false);
        if (call)
            call.close();
        setCall(null);
        setremoteUser(null);
    }

    const callClosedByRemoteHandler = () => {
        console.log("Call closed by remote peer");
        setcallClosedByRemote(true);
        setTimeout(() => {
            setcallClosedByRemote(false);
        }, 2500);
        if (localStreamRef.current) {
            console.log("Stopping local stream tracks");
            localStreamRef.current.getTracks().forEach(track => track.stop());
            localStreamRef.current = null;
        }
        if (localVideo.current) localVideo.current.srcObject = null;
        setAlreadyInCall(false);
        if (call)
            call.close();
        setCall(null);
        setremoteUser(null);
    }

    const stopCallRequests = () => {
        console.log("Stopping call requests called");
        setisWaiting(false);
        if (localStreamRef.current) {
            console.log("Stopping local stream tracks");
            localStreamRef.current.getTracks().forEach(track => track.stop());
            localStreamRef.current = null;
        }
        if (localVideo.current) localVideo.current.srcObject = null;
        if (call)
            call.close();
        setremoteUser(null);
        socket.emit("call-request-cancelled", { from: this_user.id, to: remoteUser.id });
    }

    const endCall = () => {
        console.log("Ending call called");
        if (call) {
            call.close();
        }
        if (localStreamRef.current) {
            console.log("Stopping local stream tracks");
            localStreamRef.current.getTracks().forEach(track => track.stop());
            localStreamRef.current = null;
        }
        if (localVideo.current) localVideo.current.srcObject = null;
        setAlreadyInCall(false);
        setremoteUser(null);
        socket.emit("call-closed-by-remote", { from: this_user.id, to: remoteUser ? remoteUser.id : call.metadata.id });
        setCall(null);
    }

    const errorCallHandler = (err) => {
        console.error("Call error:", err);
        if (localStreamRef.current) {
            console.log("Stopping local stream tracks");
            localStreamRef.current.getTracks().forEach(track => track.stop());
            localStreamRef.current = null;
        }
        if (localVideo.current) localVideo.current.srcObject = null;
        setAlreadyInCall(false);
        if (call)
            call.close();
    }

    const callPeer = async () => {
        setisWaiting(true);
        const remotePeerId = await getUserPeerId(remoteUser.id);
        console.log("Calling peer ID:", remotePeerId);

        try {
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                console.error("Media devices API not supported");
                throw new Error("Media devices API not supported");
            }

            console.log("Requesting media stream...");
            const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            console.log("Media stream obtained successfully");
            localStreamRef.current = stream; // instant update

            console.log("Obtained local media stream :", stream);
            if (localVideo.current) localVideo.current.srcObject = stream;

            const call = peer.call(remotePeerId, stream, {
                metadata: {
                    id: this_user.id,
                    username: this_user.username,
                    firstname: this_user.firstname,
                    lastname: this_user.lastname,
                    icon: this_user.icon,
                },
            });

            call.on("stream", (remoteStream) => {
                console.log("Received remote stream");
                setAlreadyInCall(true);
                setisWaiting(false);
                console.log("Received remote stream from:", call.peer);
                if (remoteVideo.current) remoteVideo.current.srcObject = remoteStream;
                else console.error("remoteVideo ref is null");
            });

            call.on("error", (err: any) => errorCallHandler(err));

            setCall(call);
        }
        catch (error) {
            setisWaiting(false);
            setAlreadyInCall(false);
            if (localStreamRef.current) {
                console.log("Stopping local stream tracks");
                localStreamRef.current.getTracks().forEach(track => track.stop());
                localStreamRef.current = null;
            }
            if (localVideo.current) localVideo.current.srcObject = null;
            if (call) call.close();
            setCall(null);
            setremoteUser(null);
            socket.emit("call-request-cancelled", { from: this_user.id, to: remoteUser.id });
            if (error.name === "NotAllowedError") {
                setError("Camera or microphone permission access denied");
            } else if (error.name === "NotFoundError" || error.name === "DevicesNotFoundError") {
                setError("No camera or microphone found");
            } else if (error.name === "NotReadableError" || error.name === "TrackStartError") {
                setError("Device already in use by another application");
            } else if (error.name === "OverconstrainedError" || error.name === "ConstraintNotSatisfiedError") {
                setError("Constraints cannot be satisfied by available devices");
            } else if (error.name === "SecurityError") {
                setError("8: Security error (maybe in an insecure context)");
            } else if (error.name === "AbortError") {
                setError("9: Media device initialization aborted");
            } else {
                setError("10: Unknown error !");
            }
            setTimeout(() => {
                setError(null);
            }, 3000);
        }
    };

    useEffect(() => {
        if (remoteUser) {
            if (remoteUser.is_active) {
                setisWaiting(true);
                callPeer();
            } else {
                setError(`cannot make a call, ${remoteUser.username} is offline.`);
                setremoteUser(null);
                setTimeout(() => {
                    setError(null);
                }, 3000);
            }
        }
    }, [remoteUser]);

    return (
        <>
            {(alreadyInCall || isWaiting) && (
                <div className="absolute z-[98] top-0 left-0 h-screen w-screen p-4 md:p-20 bg-black bg-opacity-50 flex items-center justify-center">
                    <div className="relative h-full w-full">
                        <div className="relative h-full w-full">
                            <video ref={remoteVideo} autoPlay className="w-full h-full object-cover border rounded-4xl" />
                            {isWaiting && (
                                <div className="z-[99] absolute top-0 left-0 h-full w-full flex items-center justify-center backdrop-blur-sm">
                                    <Card className="w-80 bg-white shadow-lg rounded-2xl text-center border border-gray-200">
                                        <CardHeader>
                                            <h2 className="text-lg font-semibold text-gray-800">Calling...</h2>
                                        </CardHeader>
                                        
                                        <CardContent className="flex flex-col items-center gap-4">
                                            <div className="relative w-20 h-20 animate-pulse rounded-full overflow-hidden border-4 border-blue-500 shadow-md">
                                                <Image
                                                    src={remoteUser.icon}
                                                    alt={`${remoteUser.firstname} ${remoteUser.lastname}`}
                                                    fill
                                                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 200px"
                                                    className="object-cover"
                                                />
                                            </div>
                                            <h1 className="text-gray-800 font-semibold text-lg">{`${remoteUser.firstname} ${remoteUser.lastname}`}</h1>
                                        </CardContent>
                                        <Button size="icon" onClick={stopCallRequests} className="cursor-pointer bg-red-500 hover:bg-red-600 w-18 h-18 rounded-full p-3 mb-4 mx-auto">
                                            <PhoneOff className="text-white" />
                                        </Button>
                                    </Card>
                                </div>
                            )}
                        </div>
                        <video ref={localVideo} autoPlay muted className="absolute object-cover bottom-4 right-4 w-64 h-48 border rounded-2xl" />
                        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex items-center justify-center">
                            <Button size="icon" onClick={endCall} className="cursor-pointer bg-red-500 hover:bg-red-600 w-18 h-18 rounded-full p-3">
                                <PhoneOff className="text-white" />
                            </Button>
                        </div>
                    </div>
                </div>
            )}
            {CallComming && !alreadyInCall && (
                <div className="z-[99] absolute top-0 left-0 h-screen w-screen flex items-center justify-center bg-black/30 backdrop-blur-sm">
                    <IncomingCallCard user={{ firstName: call.metadata.firstname, lastName: call.metadata.lastname, avatar: call.metadata.icon }} onAccept={() => acceptCall()} onReject={() => rejectCall()} />
                </div>
            )}
            {callClosedByRemote && (
                <div className="z-[99] absolute top-0 left-0 h-screen w-screen flex items-center justify-center bg-black/30 backdrop-blur-sm">
                    <Card className="w-80 bg-white shadow-lg rounded-2xl text-center border border-gray-200">
                        <CardHeader>
                            <h2 className="text-lg font-semibold text-gray-800">Call Ended</h2>
                        </CardHeader>
                        
                        <CardContent className="flex flex-col items-center gap-4">
                            <p className="text-gray-700 font-medium text-lg">
                                The call has been ended by the other user.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            )}
            {remoteinCall && (
                <div className="z-[99] absolute top-0 left-0 h-screen w-screen flex items-center justify-center bg-black/30 backdrop-blur-sm">
                    <Card className="w-80 bg-white shadow-lg rounded-2xl text-center border border-gray-200">
                        <CardHeader>
                            <h2 className="text-lg font-semibold text-gray-800">Remote User in Call</h2>
                        </CardHeader>
                        
                        <CardContent className="flex flex-col items-center gap-4">
                            <p className="text-gray-700 font-medium text-lg">
                                The remote user is currently in a another call.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            )}
            {error && (
                <div className="z-[99] absolute top-0 left-0 h-screen w-screen flex items-center justify-center bg-black/30 backdrop-blur-sm">
                    <Card className="w-80 bg-white shadow-lg rounded-2xl text-center border border-gray-200">
                        <CardContent className="flex flex-col items-center gap-4">
                            <p className="text-gray-700 font-medium text-lg">
                                {error}
                            </p>
                        </CardContent>
                    </Card>
                </div>
            )}
        </>
    );
}

interface IncomingCallCardProps {
  user: {
    firstName: string;
    lastName: string;
    avatar?: string;
  };
  onAccept: () => void;
  onReject: () => void;
}

const IncomingCallCard: React.FC<IncomingCallCardProps> = ({
  user,
  onAccept,
  onReject,
}) => {
  return (
    <Card className="w-80 bg-white shadow-lg rounded-2xl text-center border border-gray-200">
        <CardHeader>
            <h2 className="text-lg font-semibold text-gray-800">Incoming Call</h2>
        </CardHeader>

        <CardContent className="flex flex-col items-center gap-4">
            <div className="relative w-20 h-20 vibrate rounded-full overflow-hidden border-4 border-green-500 shadow-md">
            <Image
                src={user.avatar || "/default-avatar.png"}
                alt={`${user.firstName} ${user.lastName}`}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 200px"
                className="object-cover rounded-full"
            />
            </div>
            <p className="text-gray-700 font-medium text-lg">
            {user.firstName} {user.lastName}
            </p>
        </CardContent>

        <CardFooter className="flex justify-center gap-6">
            <Button
            size="icon"
            onClick={() => {console.log("Accepted called"); onAccept();}}
            className="bg-green-500 hover:bg-green-600 rounded-full p-6"
            >
            <Phone className="w-5 h-5 text-white" />
            </Button>
            <Button
            size="icon"
            onClick={onReject}
            className="bg-red-500 hover:bg-red-600 rounded-full p-6"
            >
            <PhoneOff className="w-5 h-5 text-white" />
            </Button>
        </CardFooter>
    </Card>
  );
};
