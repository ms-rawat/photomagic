// --- Create this new file in src/pages/EditorPage.jsx ---
// This is all the code that USED to be in App.jsx

import React, { useState, useEffect, useRef } from 'react';
import { fabric } from 'fabric'; // <-- FIX: This is the correct v5 import
import { useAuth } from '../context/AuthContext'; // <-- FIX: Removed .js extension

// --- Our Placeholder Overlays ---
const OVERLAYS = [
    { name: "Rajasthani Turban", url: "https://i.imgur.com/p1S6HkC.png" },
    { name: "Sunglasses", url: "https://i.imgur.com/kPRiFhM.png" },
    { name: "Moustache", url: "https://i.imgur.com/WJCa4zJ.png" },
];

// --- 1. Header Component ---
function Header() {
    const { user, logout } = useAuth(); // <-- Get user and logout

    return (
        <header className="bg-white shadow-sm sticky top-0 z-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    <h1 className="text-2xl font-bold text-gray-900">
                        📸 Photo Magic
                    </h1>
                    {/* --- NEW: Auth Section --- */}
                    <div className="flex items-center space-x-4">
                        <span className="text-sm text-gray-600 hidden sm:block">
                            Welcome, {user.email}
                        </span>
                        <button
                            onClick={logout}
                            className="bg-red-500 text-white font-semibold py-2 px-4 rounded-lg shadow hover:bg-red-600 transition duration-300 ease-in-out"
                        >
                            Log Out
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
}

// --- 2. Image Uploader Component ---
function ImageUploader({ onImageUpload }) {
    const fileInputRef = useRef(null);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                onImageUpload(event.target.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const triggerFileInput = () => {
        fileInputRef.current.click();
    };

    return (
        <div>
            <input
                type="file"
                accept="image/png, image/jpeg"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
            />
            <button
                onClick={triggerFileInput}
                className="w-full bg-blue-600 text-white font-semibold py-3 px-4 rounded-lg shadow hover:bg-blue-700 transition duration-300 ease-in-out"
            >
                Upload Image
            </button>
        </div>
    );
}

// --- 3. Overlay Library Component ---
function OverlayLibrary({ onAddOverlay }) {
    return (
        <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800">Overlay Library</h3>
            <div className="grid grid-cols-3 gap-3">
                {OVERLAYS.map((overlay) => (
                    <button
                        key={overlay.name}
                        onClick={() => onAddOverlay(overlay.url)}
                        title={`Add ${overlay.name}`}
                        className="bg-gray-200 p-2 rounded-lg shadow-sm hover:bg-gray-300 hover:shadow-md transition aspect-square flex items-center justify-center overflow-hidden"
                    >
                        <img 
                            src={overlay.url} 
                            alt={overlay.name} 
                            className="max-w-full max-h-full object-contain" 
                            crossOrigin="anonymous" // Important for canvas
                        />
                    </button>
                ))}
            </div>
        </div>
    );
}

// --- 4. Contextual Tools Component ---
function ContextualTools({ onDelete, hasSelection }) {
    return (
        <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800">Selected Tool</h3>
            <button
                onClick={onDelete}
                disabled={!hasSelection}
                className={`w-full font-semibold py-3 px-4 rounded-lg shadow transition duration-300 ease-in-out ${
                    hasSelection
                        ? "bg-red-500 text-white hover:bg-red-600"
                        : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
            >
                Delete Selected
            </button>
        </div>
    );
}

// --- 5. Main Canvas Component ---
function MainCanvas({ canvasRef, setCanvas, onSelectionChange }) {
    const canvasContainerRef = useRef(null);

    useEffect(() => {
        // Initialize the Fabric.js canvas
        const container = canvasContainerRef.current;
        // Use fabric.Canvas (lowercase c)
        const canvas = new fabric.Canvas('canvas', {
            width: container.clientWidth,
            height: 500, // Initial height
            backgroundColor: '#f3f4f6' // bg-gray-100
        });
        setCanvas(canvas);
        canvasRef.current = canvas;

        // Handle object selection events
        canvas.on('selection:created', () => onSelectionChange(true));
        canvas.on('selection:updated', () => onSelectionChange(true));
        canvas.on('selection:cleared', () => onSelectionChange(false));
        
        // Handle resize
        const resizeObserver = new ResizeObserver(entries => {
            if (entries[0]) {
                const { width } = entries[0].contentRect;
                canvas.setWidth(width);
                canvas.renderAll();
            }
        });
        resizeObserver.observe(container);

        // Cleanup
        return () => {
            resizeObserver.unobserve(container);
            canvas.dispose();
        };
    }, [setCanvas, onSelectionChange, canvasRef]);

    return (
        <div ref={canvasContainerRef} className="w-full h-[500px] lg:h-auto lg:flex-1 rounded-lg overflow-hidden">
            <canvas id="canvas"></canvas>
        </div>
    );
}

// --- 6. Download Button Component ---
function DownloadButton({ canvas }) {
    const handleDownload = () => {
        if (!canvas) return;
        // Deselect active objects for a clean download
        canvas.discardActiveObject();
        canvas.renderAll();
        
        // Create download link
        const dataURL = canvas.toDataURL({
            format: 'png',
            quality: 1.0
        });
        const link = document.createElement('a');
        link.href = dataURL;
        link.download = 'photo-magic-edit.png';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <button
            onClick={handleDownload}
            disabled={!canvas}
            className="w-full sm:w-auto bg-green-600 text-white font-semibold py-3 px-6 rounded-lg shadow hover:bg-green-700 transition duration-300 ease-in-out disabled:bg-gray-300 disabled:cursor-not-allowed"
        >
            Download Image
        </button>
    );
}

// --- NEW 7. AI Tools Component ---
function AITools({ onGenerate, isGenerating }) {
    const [prompt, setPrompt] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (prompt.trim()) {
            onGenerate(prompt);
            setPrompt(''); // Clear prompt after submission
        }
    };

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                ✨ AI Overlay Generator
            </h3>
            <form onSubmit={handleSubmit} className="space-y-3">
                <input
                    type="text"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="e.g., a cartoon pizza slice"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    disabled={isGenerating}
                />
                <button
                    type="submit"
                    disabled={isGenerating || !prompt.trim()}
                    className="w-full font-semibold py-3 px-4 rounded-lg shadow transition duration-300 ease-in-out bg-purple-600 text-white hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                    {isGenerating ? 'Generating...' : 'Generate'}
                </button>
            </form>
        </div>
    );
}

// --- NEW 8. AI Caption Modal ---
function AICaptionModal({ caption, onClose, isLoading }) {
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
                <h3 className="text-lg font-bold text-gray-900 mb-4">
                    ✨ AI-Generated Caption
                </h3>
                {isLoading ? (
                    <div className="flex justify-center items-center h-24">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    </div>
                ) : (
                    <p className="text-gray-700 whitespace-pre-wrap">{caption}</p>
                )}
                <button
                    onClick={onClose}
                    className="mt-6 w-full bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg shadow hover:bg-blue-700 transition"
                >
                    Close
                </button>
            </div>
        </div>
    );
}


// --- 9. Main EditorPage Component (UPDATED) ---
export default function EditorPage() {
    const [canvas, setCanvas] = useState(null);
    const [hasSelection, setHasSelection] = useState(false);
    const canvasRef = useRef(null);
    
    // --- NEW AI State ---
    const [isGenerating, setIsGenerating] = useState(false);
    const [showCaptionModal, setShowCaptionModal] = useState(false);
    const [captionResult, setCaptionResult] = useState('');
    const [captionLoading, setCaptionLoading] = useState(false);
    const { user } = useAuth(); // Get user for auth token

    // --- Canvas Logic ---
    const handleImageUpload = (imageUrl) => {
        if (!canvas) return;

        // Use fabric.Image (uppercase I)
        fabric.Image.fromURL(imageUrl, (img) => {
            const canvasWidth = canvas.getWidth();
            const canvasHeight = canvas.getHeight();
            const scale = Math.min(canvasWidth / img.width, canvasHeight / img.height, 1);
            
            img.set({
                scaleX: scale,
                scaleY: scale,
                originX: 'center',
                originY: 'center',
                selectable: false,
                evented: false,
            });
            
            canvas.setBackgroundImage(img, canvas.renderAll.bind(canvas), {
                 top: canvas.height / 2,
                 left: canvas.width / 2,
            });
            
            const newHeight = Math.min(img.height * scale, 800);
            canvas.setHeight(newHeight);
            canvas.renderAll();
        }, { crossOrigin: 'anonymous' });
    };

    const addOverlay = (overlayUrl) => {
        if (!canvas) return;

        // Use fabric.Image (uppercase I)
        fabric.Image.fromURL(overlayUrl, (img) => {
            img.set({
                left: canvas.getWidth() / 2 - 50,
                top: canvas.getHeight() / 2 - 50,
                originX: 'center',
                originY: 'center',
                hasControls: true,
                hasBorders: true,
                cornerColor: 'blue',
                cornerSize: 10,
                transparentCorners: false,
            });
            img.scaleToWidth(150);
            canvas.add(img);
            canvas.setActiveObject(img);
            canvas.renderAll();
        }, { crossOrigin: 'anonymous' });
    };

    const deleteSelected = () => {
        if (!canvas) return;
        const activeObjects = canvas.getActiveObjects();
        if (activeObjects && activeObjects.length) {
            activeObjects.forEach(obj => {
                canvas.remove(obj);
            });
            canvas.discardActiveObject();
            setHasSelection(false);
        }
    };

    // --- NEW AI Logic ---

    /**
     * Calls our backend to generate an image, then adds it to the canvas.
     */
    const handleGenerateOverlay = async (prompt) => {
        setIsGenerating(true);
        try {
            const response = await fetch('http://localhost:5000/api/ai/generate-overlay', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    // We could add auth here: 'Authorization': `Bearer ${user.token}`
                },
                body: JSON.stringify({ prompt }),
            });

            const data = await response.json();

            if (data.success && data.base64Image) {
                // We received a base64 string, create a data URL
                const imageUrl = `data:image/png;base64,${data.base64Image}`;
                // Add it to the canvas!
                addOverlay(imageUrl);
            } else {
                throw new Error(data.message || 'Failed to generate overlay');
            }
        } catch (error) {
            console.error(error);
            alert(`Error: ${error.message}`);
        }
        setIsGenerating(false);
    };

    /**
     * Calls our backend with the current canvas to get a caption.
     */
    const handleGenerateCaption = async () => {
        if (!canvas) return;

        setCaptionLoading(true);
        setShowCaptionModal(true);
        setCaptionResult(''); // Clear old caption

        try {
            // Get the full canvas as a data URL
            const dataURL = canvas.toDataURL({ format: 'png', quality: 0.9 });
            // Extract the base64 part
            const base64Image = dataURL.split(',')[1];

            const response = await fetch('http://localhost:5000/api/ai/generate-caption', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ image: base64Image }),
            });

            const data = await response.json();

            if (data.success && data.caption) {
                setCaptionResult(data.caption);
            } else {
                throw new Error(data.message || 'Failed to generate caption');
            }
        } catch (error) {
            console.error(error);
            setCaptionResult(`Error: ${error.message}`);
        }
        setCaptionLoading(false);
    };


    return (
        <div className="min-h-screen bg-gray-100">
            <Header /> {/* Header now contains auth info */}
            
            <main className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
                <div className="flex flex-col lg:flex-row gap-6">

                    <aside className="w-full lg:w-80 bg-white p-5 rounded-lg shadow-lg space-y-6 flex-shrink-0 h-fit sticky top-24">
                        <ImageUploader onImageUpload={handleImageUpload} />
                        <hr />
                        {/* --- NEW AI TOOLS --- */}
                        <AITools 
                            onGenerate={handleGenerateOverlay}
                            isGenerating={isGenerating}
                        />
                        <hr />
                        <OverlayLibrary onAddOverlay={addOverlay} />
                        <hr />
                        <ContextualTools onDelete={deleteSelected} hasSelection={hasSelection} />
                    </aside>

                    <div className="flex-1 flex flex-col gap-4">
                        <MainCanvas 
                            canvasRef={canvasRef} 
                            setCanvas={setCanvas}
                            onSelectionChange={setHasSelection} 
                        />
                        <div className="flex flex-col sm:flex-row gap-4 justify-center sm:justify-end">
                            {/* --- NEW CAPTION BUTTON --- */}
                            <button
                                onClick={handleGenerateCaption}
                                disabled={!canvas}
                                className="w-full sm:w-auto bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg shadow hover:bg-blue-700 transition duration-300 ease-in-out disabled:bg-gray-300 disabled:cursor-not-allowed"
                            >
                                ✨ Generate Caption
                            </button>
                            <DownloadButton canvas={canvas} />
                        </div>
                    </div>

                </div>
            </main>

            {/* --- NEW MODAL --- */}
            {showCaptionModal && (
                <AICaptionModal
                    caption={captionResult}
                    isLoading={captionLoading}
                    onClose={() => setShowCaptionModal(false)}
                />
            )}
        </div>
    );
}