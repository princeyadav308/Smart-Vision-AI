
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Camera as CameraIcon, Upload, Video, Loader2, Maximize2, Plus, Trash2, Grid, Scan, Layout } from 'lucide-react';
import { Detection, Camera } from '../types';

interface VideoFeedProps {
  isMonitoring: boolean;
  onFrameCapture: (base64: string) => Promise<Detection[]>;
  onDetectionsUpdate: (detections: Detection[], cameraName: string, frameBase64: string) => void;
}

const VideoFeed: React.FC<VideoFeedProps> = ({ isMonitoring, onFrameCapture, onDetectionsUpdate }) => {
  // State for cameras
  const [cameras, setCameras] = useState<Camera[]>([
    { id: '1', name: 'CAM-01 (Main Deck)', type: 'LIVE', status: 'ONLINE', isActive: true }
  ]);
  const [selectedCameraId, setSelectedCameraId] = useState<string | null>(null);

  // Refs for managing multiple video/canvas elements
  const videoRefs = useRef<{ [key: string]: HTMLVideoElement | null }>({});
  const canvasRefs = useRef<{ [key: string]: HTMLCanvasElement | null }>({});

  // Detection state map
  const [cameraDetections, setCameraDetections] = useState<{ [key: string]: Detection[] }>({});

  // Processing State
  const [scanningCameraId, setScanningCameraId] = useState<string | null>(null);
  const processingQueueRef = useRef<number>(0);

  // Helper: Safe Play
  const safePlayVideo = async (videoEl: HTMLVideoElement) => {
    try {
      if (videoEl.paused) await videoEl.play();
    } catch (error) {
      if ((error as Error).name !== 'AbortError') console.error("Video playback error:", error);
    }
  };

  // Camera Management
  const addCamera = () => {
    const count = cameras.length + 1;
    const newCam: Camera = {
      id: Math.random().toString(36).substr(2, 9),
      name: `CAM-${count.toString().padStart(2, '0')} (Zone ${String.fromCharCode(65 + count % 4)})`,
      type: 'LIVE',
      status: 'ONLINE',
      isActive: true
    };
    setCameras(prev => [...prev, newCam]);
  };

  // NEW: Global Upload Handler
  const handleGlobalUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      const count = cameras.length + 1;
      const newCam: Camera = {
        id: Math.random().toString(36).substr(2, 9),
        name: `UPLOAD-${count.toString().padStart(2, '0')} (${file.name})`,
        type: 'UPLOAD',
        status: 'ONLINE',
        isActive: true,
        src: url
      };
      setCameras(prev => [...prev, newCam]);
    }
    // Reset input
    event.target.value = '';
  };

  const removeCamera = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCameras(prev => prev.filter(c => c.id !== id));
    if (selectedCameraId === id) setSelectedCameraId(null);
  };

  const handleFileUpload = (id: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setCameras(prev => prev.map(c => c.id === id ? { ...c, type: 'UPLOAD', src: url } : c));
    }
  };

  // Initialize Streams for "LIVE" cameras
  useEffect(() => {
    cameras.forEach(async (cam) => {
      const videoEl = videoRefs.current[cam.id];
      if (!videoEl) return;

      if (cam.type === 'LIVE' && !videoEl.srcObject) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 640 } } });
          videoEl.srcObject = stream;
          safePlayVideo(videoEl);
        } catch (e) {
          console.error(`Error initializing cam ${cam.id}`, e);
        }
      } else if (cam.type === 'UPLOAD' && cam.src && videoEl.src !== cam.src) {
        videoEl.src = cam.src;
        videoEl.loop = true;
        safePlayVideo(videoEl);
      }
    });
  }, [cameras]);

  // Scanning Engine: Process cameras round-robin style to respect API limits
  useEffect(() => {
    let isActive = true;
    let timer: NodeJS.Timeout;

    const processNextCamera = async () => {
      if (!isActive || !isMonitoring) {
        setScanningCameraId(null);
        return;
      }

      if (cameras.length === 0) {
        timer = setTimeout(processNextCamera, 1000);
        return;
      }

      // Pick next camera index based on counter
      const camIndex = processingQueueRef.current % cameras.length;
      const cam = cameras[camIndex];
      processingQueueRef.current++;

      if (!cam.isActive) {
        timer = setTimeout(processNextCamera, 200); // Skip inactive
        return;
      }

      const videoEl = videoRefs.current[cam.id];
      if (videoEl && videoEl.readyState === 4) {
        setScanningCameraId(cam.id);

        try {
          const canvas = document.createElement('canvas');
          canvas.width = videoEl.videoWidth;
          canvas.height = videoEl.videoHeight;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(videoEl, 0, 0, canvas.width, canvas.height);

          const base64 = canvas.toDataURL('image/jpeg', 0.85); // Higher quality for better detection
          const results = await onFrameCapture(base64);

          // Update detections for this camera (replaces old ones)
          if (isActive && isMonitoring) {
            setCameraDetections(prev => ({ ...prev, [cam.id]: results }));
            if (results.length > 0) {
              // Create screenshot with bounding boxes drawn on it
              const screenshotCanvas = document.createElement('canvas');
              screenshotCanvas.width = canvas.width;
              screenshotCanvas.height = canvas.height;
              const screenshotCtx = screenshotCanvas.getContext('2d');

              if (screenshotCtx) {
                // Draw the video frame
                screenshotCtx.drawImage(canvas, 0, 0);

                // Draw detection boxes on the screenshot
                results.forEach(det => {
                  if (det.box_2d) {
                    const { xmin, ymin, xmax, ymax } = det.box_2d;
                    const x = (xmin / 1000) * screenshotCanvas.width;
                    const y = (ymin / 1000) * screenshotCanvas.height;
                    const w = ((xmax - xmin) / 1000) * screenshotCanvas.width;
                    const h = ((ymax - ymin) / 1000) * screenshotCanvas.height;

                    // Box color based on severity
                    const boxColor = det.severity === 'CRITICAL' ? '#F04438' :
                      det.severity === 'HIGH' ? '#F97316' :
                        det.severity === 'MEDIUM' ? '#F59E0B' : '#22C55E';

                    // Draw box
                    screenshotCtx.strokeStyle = boxColor;
                    screenshotCtx.lineWidth = 3;
                    screenshotCtx.strokeRect(x, y, w, h);

                    // Draw label background
                    screenshotCtx.font = 'bold 14px sans-serif';
                    const labelText = det.label;
                    const textMetrics = screenshotCtx.measureText(labelText);
                    const labelHeight = 20;
                    const labelWidth = textMetrics.width + 10;

                    screenshotCtx.fillStyle = boxColor;
                    screenshotCtx.fillRect(x, y - labelHeight, labelWidth, labelHeight);

                    // Draw label text
                    screenshotCtx.fillStyle = '#FFFFFF';
                    screenshotCtx.fillText(labelText, x + 5, y - 5);
                  }
                });

                const screenshotBase64 = screenshotCanvas.toDataURL('image/jpeg', 0.9);
                onDetectionsUpdate(results, cam.name, screenshotBase64);
              } else {
                onDetectionsUpdate(results, cam.name, base64);
              }
            }
          }
        } catch (e) {
          console.error("Scanning error", e);
        }
      }

      // Schedule next scan - 500ms for continuous detection (paid tier with high RPM)
      if (isActive && isMonitoring) {
        timer = setTimeout(processNextCamera, 500);
      } else {
        setScanningCameraId(null);
      }
    };

    if (isMonitoring) {
      processNextCamera();
    } else {
      setScanningCameraId(null);
      setCameraDetections({});
    }

    return () => {
      isActive = false;
      clearTimeout(timer);
    };
  }, [isMonitoring, cameras, onFrameCapture, onDetectionsUpdate]);


  // Drawing Loop (Runs for all cameras continuously)
  const drawOverlay = useCallback(() => {
    cameras.forEach(cam => {
      const video = videoRefs.current[cam.id];
      const canvas = canvasRefs.current[cam.id];
      const dets = cameraDetections[cam.id] || [];

      if (video && canvas) {
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Match dimensions
        if (canvas.width !== video.clientWidth) {
          canvas.width = video.clientWidth;
          canvas.height = video.clientHeight;
        }

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        dets.forEach(det => {
          if (!det.box_2d) return;
          const { ymin, xmin, ymax, xmax } = det.box_2d;
          const x = (xmin / 1000) * canvas.width;
          const y = (ymin / 1000) * canvas.height;
          const w = ((xmax - xmin) / 1000) * canvas.width;
          const h = ((ymax - ymin) / 1000) * canvas.height;

          let color = '#12B76A';
          if (det.severity === 'MEDIUM') color = '#FDB022';
          if (det.severity === 'HIGH') color = '#F79009';
          if (det.severity === 'CRITICAL') color = '#F04438';

          ctx.strokeStyle = color;
          ctx.lineWidth = selectedCameraId === cam.id ? 3 : 2;
          ctx.strokeRect(x, y, w, h);

          // Label
          ctx.fillStyle = color;
          const text = `${det.label}`;
          ctx.font = '600 12px Inter';
          const textWidth = ctx.measureText(text).width + 8;
          ctx.fillRect(x, y - 24, textWidth, 24);
          ctx.fillStyle = '#fff';
          ctx.fillText(text, x + 4, y - 8);
        });
      }
    });
    requestAnimationFrame(drawOverlay);
  }, [cameras, cameraDetections, selectedCameraId]);

  useEffect(() => {
    const anim = requestAnimationFrame(drawOverlay);
    return () => cancelAnimationFrame(anim);
  }, [drawOverlay]);


  // Grid Calculation
  const getGridClass = () => {
    if (selectedCameraId) return 'grid-cols-1';
    const count = cameras.length;
    if (count <= 1) return 'grid-cols-1';
    if (count <= 4) return 'grid-cols-2';
    if (count <= 9) return 'grid-cols-3';
    if (count <= 16) return 'grid-cols-4';
    return 'grid-cols-4 xl:grid-cols-5';
  };

  return (
    <div className="flex flex-col gap-3 w-full bg-white dark:bg-slate-900 p-4 rounded-2xl border border-[#E4E7EC] dark:border-slate-800 shadow-[0_8px_30px_rgba(0,0,0,0.12)] dark:shadow-none transition-colors duration-300">

      {/* Controls Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F1F3F5] dark:border-slate-800 pb-4">
        <div className="flex items-center gap-2">
          <Layout className="text-[#667085] dark:text-slate-400" size={20} />
          <h3 className="font-semibold text-[#101828] dark:text-white">Camera Matrix</h3>
          <span className="bg-[#F2F4F7] dark:bg-slate-800 text-[#667085] dark:text-slate-400 text-xs px-2 py-0.5 rounded-full border border-[#E4E7EC] dark:border-slate-700">
            {cameras.length} Active
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={addCamera}
            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-[#2E90FA] bg-[#EFF8FF] dark:bg-blue-900/20 rounded-md border border-[#B2DDFF] dark:border-blue-900/30 hover:bg-[#D1E9FF] dark:hover:bg-blue-900/40 transition-colors"
          >
            <Plus size={16} /> Add Cam
          </button>
          <label className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-[#344054] dark:text-slate-300 bg-white dark:bg-slate-800 rounded-md border border-[#E4E7EC] dark:border-slate-700 hover:bg-[#F9FAFB] dark:hover:bg-slate-700 cursor-pointer transition-colors select-none">
            <Upload size={16} /> Upload Video
            <input type="file" accept="video/*" className="hidden" onChange={handleGlobalUpload} />
          </label>
          {selectedCameraId && (
            <button
              onClick={() => setSelectedCameraId(null)}
              className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-[#344054] dark:text-slate-300 bg-white dark:bg-slate-800 rounded-md border border-[#E4E7EC] dark:border-slate-700 hover:bg-[#F9FAFB] dark:hover:bg-slate-700"
            >
              <Grid size={16} /> Grid View
            </button>
          )}
        </div>
      </div>

      {/* Camera Grid */}
      <div className={`grid ${getGridClass()} gap-4 auto-rows-min transition-all duration-300 min-h-[300px]`}>
        {cameras.filter(c => selectedCameraId ? c.id === selectedCameraId : true).map((cam) => (
          <div
            key={cam.id}
            className={`relative bg-[#101828] rounded-xl overflow-hidden border border-[#E4E7EC] dark:border-slate-700 group shadow-sm ${selectedCameraId ? 'h-[400px] w-full' : 'aspect-video'}`}
            onClick={() => !selectedCameraId && setSelectedCameraId(cam.id)}
          >
            <video
              ref={el => { videoRefs.current[cam.id] = el; }}
              className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
              autoPlay muted playsInline loop
            />
            <canvas
              ref={el => { canvasRefs.current[cam.id] = el; }}
              className="absolute inset-0 w-full h-full pointer-events-none"
            />

            {/* Overlays */}
            <div className="absolute top-0 left-0 w-full p-3 flex justify-between items-start bg-gradient-to-b from-black/60 to-transparent">
              <div className="flex items-center gap-2">
                <div className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wider flex items-center gap-1.5 ${scanningCameraId === cam.id ? 'bg-[#2E90FA] text-white' : 'bg-black/50 text-white border border-white/20'}`}>
                  {scanningCameraId === cam.id ? <Scan size={10} className="animate-spin" /> : <Video size={10} />}
                  {cam.name}
                </div>
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                <label className="p-1.5 bg-black/50 hover:bg-[#2E90FA] text-white rounded cursor-pointer backdrop-blur-md">
                  <Upload size={14} />
                  <input type="file" accept="video/*" className="hidden" onChange={(e) => handleFileUpload(cam.id, e)} />
                </label>
                {!selectedCameraId ? (
                  <button onClick={() => setSelectedCameraId(cam.id)} className="p-1.5 bg-black/50 hover:bg-[#2E90FA] text-white rounded backdrop-blur-md">
                    <Maximize2 size={14} />
                  </button>
                ) : (
                  <button onClick={() => setSelectedCameraId(null)} className="p-1.5 bg-black/50 hover:bg-[#2E90FA] text-white rounded backdrop-blur-md">
                    <Grid size={14} />
                  </button>
                )}
                <button onClick={(e) => removeCamera(cam.id, e)} className="p-1.5 bg-black/50 hover:bg-[#F04438] text-white rounded backdrop-blur-md">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            {/* Scanning Indicator Border */}
            {scanningCameraId === cam.id && (
              <div className="absolute inset-0 border-2 border-[#2E90FA] z-10 pointer-events-none animate-pulse"></div>
            )}
          </div>
        ))}

        {/* Placeholder if empty */}
        {cameras.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center h-64 bg-[#F9FAFB] dark:bg-slate-800 rounded-xl border-2 border-dashed border-[#D0D5DD] dark:border-slate-600 text-[#667085] dark:text-slate-400">
            <CameraIcon size={48} className="mb-4 opacity-50" />
            <p className="font-medium">No Active Feeds</p>
            <div className="flex gap-4 mt-2">
              <button onClick={addCamera} className="text-[#2E90FA] hover:underline">Add a Camera</button>
              <span className="text-gray-300">|</span>
              <label className="text-[#2E90FA] hover:underline cursor-pointer">
                Upload Video
                <input type="file" accept="video/*" className="hidden" onChange={handleGlobalUpload} />
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoFeed;
