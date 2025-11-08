// import React, { useEffect, useRef, useState } from "react";

// export default function QRScanner({ onScan, continuous = true }) {
//   const videoRef = useRef(null);
//   const canvasRef = useRef(null);

//   const [glow, setGlow] = useState(false);

//   useEffect(() => {
//     let stream;

//     const startCamera = async () => {
//       try {
//         stream = await navigator.mediaDevices.getUserMedia({
//           video: { facingMode: "environment" },
//         });
//         videoRef.current.srcObject = stream;
//         videoRef.current.setAttribute("playsinline", true);
//         await videoRef.current.play();
//         tick();
//       } catch (e) {
//         console.error("Camera error:", e);
//       }
//     };

//     startCamera();

//     const stopCamera = () => {
//       if (stream) {
//         stream.getTracks().forEach((track) => track.stop());
//       }
//     };

//     return stopCamera;
//   }, []);

//   const tick = () => {
//     requestAnimationFrame(tick);

//     if (!videoRef.current || !canvasRef.current) return;

//     const canvas = canvasRef.current;
//     const ctx = canvas.getContext("2d");

//     canvas.width = videoRef.current.videoWidth;
//     canvas.height = videoRef.current.videoHeight;

//     ctx.drawImage(videoRef.current, 0, 0);

//     try {
//       const imageData = ctx.getImageData(
//         0,
//         0,
//         canvas.width,
//         canvas.height
//       );

//       // ✅ Try QR scanning
//       const code = window.jsQR(imageData.data, canvas.width, canvas.height);

//       if (code) {
//         setGlow(true);
//         setTimeout(() => setGlow(false), 500);

//         onScan(code.data);

//         // ✅ if continuous == false → stop scanning
//         if (!continuous) return;
//       }
//     } catch (err) {}
//   };

//   return (
//     <div className="relative">
//       <video
//         ref={videoRef}
//         className={`w-full rounded-lg ${
//           glow ? "ring-4 ring-green-500 shadow-green-500" : "ring-2 ring-gray-300"
//         } transition-all duration-300`}
//       />

//       <canvas ref={canvasRef} className="hidden" />
//     </div>
//   );
// }


import React, { useEffect, useRef, useState } from "react";
import jsQR from "jsqr"; // ✅ Properly import the QR decoding library

export default function QRScanner({ onScan, continuous = true }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [glow, setGlow] = useState(false);
  const [scanning, setScanning] = useState(true);

  useEffect(() => {
    let stream;

    const startCamera = async () => {
      try {
        // ✅ Request camera access
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.setAttribute("playsinline", true);
          await videoRef.current.play();

          // Wait briefly to ensure video is ready
          setTimeout(() => scanFrame(), 400);
        }
      } catch (err) {
        console.error("Camera access error:", err);
      }
    };

    startCamera();

    // ✅ Stop camera when component unmounts
    return () => {
      setScanning(false);
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // ✅ Frame-by-frame scanning logic
  const scanFrame = () => {
    if (!scanning || !videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

    // ✅ Decode QR code
    const code = jsQR(imageData.data, canvas.width, canvas.height);

    if (code) {
      setGlow(true);
      setTimeout(() => setGlow(false), 500);

      // Pass decoded data to parent
      onScan(code.data);

      if (!continuous) {
        setScanning(false);
        return;
      }
    }

    // Keep scanning continuously
    requestAnimationFrame(scanFrame);
  };

  return (
    <div className="relative flex justify-center items-center">
      <video
        ref={videoRef}
        className={`w-full rounded-lg ${
          glow
            ? "ring-4 ring-green-500 shadow-green-500"
            : "ring-2 ring-gray-300"
        } transition-all duration-300`}
      />

      {/* Hidden canvas used for frame processing */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Optional visual overlay */}
      <div className="absolute inset-0 border-4 border-dashed border-green-400 rounded-lg pointer-events-none"></div>
    </div>
  );
}
