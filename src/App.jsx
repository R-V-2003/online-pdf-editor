import { useState, useRef, useEffect, useCallback } from 'react';
import { PDFDocument, rgb, StandardFonts, degrees } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf';
import './App.css';

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@3.11.174/legacy/build/pdf.worker.min.js`;

// SVG Icons as components
const Icons = {
  select: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z"/><path d="M13 13l6 6"/></svg>,
  text: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg>,
  rectangle: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/></svg>,
  circle: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/></svg>,
  line: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="19" x2="19" y2="5"/></svg>,
  arrow: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>,
  draw: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>,
  highlight: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>,
  undo: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg>,
  redo: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 7v6h-6"/><path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7"/></svg>,
  eraser: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 20H7L3 16a1 1 0 0 1 0-1.4l9.9-9.9a1 1 0 0 1 1.4 0l5.3 5.3a1 1 0 0 1 0 1.4L11 20"/><path d="M6 11l8 8"/></svg>,
  stickyNote: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15.5 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z"/><path d="M15 3v6h6"/></svg>,
  image: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>,
  thumbnails: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>,
  print: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>,
  rotate: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>,
  crop: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6.13 1L6 16a2 2 0 0 0 2 2h15"/><path d="M1 6.13L16 6a2 2 0 0 1 2 2v15"/></svg>,
  polygon: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>,
  opacity: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>,
  download: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>,
  upload: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>,
  trash: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>,
  sidebar: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="9" y1="3" x2="9" y2="21"/></svg>,
  close: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  folder: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>,
  left: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>,
  right: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>,
  minus: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  plus: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  warning: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
  check: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
  info: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>,
  pencil: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>,
  move: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="5 9 2 12 5 15"/><polyline points="9 5 12 2 15 5"/><polyline points="15 19 12 22 9 19"/><polyline points="19 9 22 12 19 15"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="12" y1="2" x2="12" y2="22"/></svg>,
  zoomIn: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>,
  zoomOut: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/></svg>,
  maximize: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>,
  panelClose: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>,
  panelOpen: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>,
};

function App() {
  const [pdfFile, setPdfFile] = useState(null);
  const [pdfDoc, setPdfDoc] = useState(null);
  const [pdfBytes, setPdfBytes] = useState(null);
  const [originalPdfBuffer, setOriginalPdfBuffer] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [scale, setScale] = useState(1.5);
  const [elements, setElements] = useState([]);
  const [selectedElement, setSelectedElement] = useState(null);
  const [activeTool, setActiveTool] = useState('select');
  const [fillColor, setFillColor] = useState('#ff0000');
  const [strokeColor, setStrokeColor] = useState('#000000');
  const [fontSize, setFontSize] = useState(16);
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [fontFamily, setFontFamily] = useState('Arial');
  const [opacity, setOpacity] = useState(1);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawStart, setDrawStart] = useState({ x: 0, y: 0 });
  const [currentShape, setCurrentShape] = useState(null);
  const [resizing, setResizing] = useState(null);
  const [textInput, setTextInput] = useState('');
  const [textPosition, setTextPosition] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const [showThumbnails, setShowThumbnails] = useState(false);
  const [pageRotation, setPageRotation] = useState(0);
  const [showCrop, setShowCrop] = useState(false);
  const [cropArea, setCropArea] = useState(null);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [notePosition, setNotePosition] = useState(null);
  const [insertedImages, setInsertedImages] = useState([]);
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const textInputRef = useRef(null);
  const imageInputRef = useRef(null);
  const thumbnailCanvasRefs = useRef({});

  const tools = [
    { id: 'select', icon: Icons.select, label: 'Select', shortcut: 'V' },
    { id: 'text', icon: Icons.text, label: 'Text', shortcut: 'T' },
    { id: 'rectangle', icon: Icons.rectangle, label: 'Rectangle', shortcut: 'R' },
    { id: 'circle', icon: Icons.circle, label: 'Circle', shortcut: 'C' },
    { id: 'line', icon: Icons.line, label: 'Line', shortcut: 'L' },
    { id: 'arrow', icon: Icons.arrow, label: 'Arrow', shortcut: 'A' },
    { id: 'draw', icon: Icons.draw, label: 'Draw', shortcut: 'P' },
    { id: 'highlight', icon: Icons.highlight, label: 'Highlight', shortcut: 'H' },
    { id: 'polygon', icon: Icons.polygon, label: 'Polygon', shortcut: 'G' },
    { id: 'stickyNote', icon: Icons.stickyNote, label: 'Sticky Note', shortcut: 'N' },
    { id: 'eraser', icon: Icons.eraser, label: 'Eraser', shortcut: 'E' },
    { id: 'image', icon: Icons.image, label: 'Insert Image', shortcut: 'I' },
  ];

  const actionTools = [
    { id: 'undo', icon: Icons.undo, label: 'Undo', shortcut: 'Ctrl+Z', action: 'undo' },
    { id: 'redo', icon: Icons.redo, label: 'Redo', shortcut: 'Ctrl+Y', action: 'redo' },
    { id: 'print', icon: Icons.print, label: 'Print', shortcut: 'Ctrl+P', action: 'print' },
    { id: 'rotate', icon: Icons.rotate, label: 'Rotate Page', shortcut: 'Ctrl+R', action: 'rotate' },
    { id: 'crop', icon: Icons.crop, label: 'Crop Page', shortcut: 'Ctrl+Shift+C', action: 'crop' },
    { id: 'thumbnails', icon: Icons.thumbnails, label: 'Thumbnails', shortcut: 'T', action: 'thumbnails' },
  ];

  // Save to history
  const saveToHistory = useCallback((newElements) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(JSON.stringify(newElements));
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  }, [history, historyIndex]);

  // Undo
  const undo = useCallback(() => {
    if (historyIndex > 0) {
      const prevState = JSON.parse(history[historyIndex - 1]);
      setElements(prevState);
      setHistoryIndex(historyIndex - 1);
    }
  }, [history, historyIndex]);

  // Redo
  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const nextState = JSON.parse(history[historyIndex + 1]);
      setElements(nextState);
      setHistoryIndex(historyIndex + 1);
    }
  }, [history, historyIndex]);

  // Print PDF
  const printPdf = useCallback(async () => {
    if (!pdfBytes) return;
    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const printWindow = window.open(url, '_blank');
    if (printWindow) {
      printWindow.onload = () => {
        printWindow.print();
      };
    }
  }, [pdfBytes]);

  // Rotate page
  const rotatePage = useCallback(() => {
    setPageRotation((prev) => (prev + 90) % 360);
  }, []);

  // Handle file upload
  const handleFileUpload = async (file) => {
    if (!file || file.type !== 'application/pdf') {
      setError('Please upload a valid PDF file');
      return;
    }
    setIsLoading(true);
    setError(null);
    setUploadProgress(0);

    try {
      setUploadProgress(10);
      const reader = new FileReader();
      reader.onprogress = (e) => {
        if (e.lengthComputable) {
          setUploadProgress(Math.round((e.loaded / e.total) * 50) + 10);
        }
      };
      reader.onload = async (e) => {
        try {
          setUploadProgress(60);
          // Store the original ArrayBuffer
          const arrayBuffer = e.target.result;
          setOriginalPdfBuffer(arrayBuffer);
          const bytes = new Uint8Array(arrayBuffer.slice(0));
          setPdfBytes(bytes);
          setPdfFile(file.name);
          setUploadProgress(70);
          const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer.slice(0)) });
          const pdf = await loadingTask.promise;
          setUploadProgress(95);
          setPdfDoc(pdf);
          setTotalPages(pdf.numPages);
          setCurrentPage(1);
          setElements([]);
          setHistory([]);
          setHistoryIndex(-1);
          setInsertedImages([]);
          setPageRotation(0);
          setUploadProgress(100);
          setTimeout(() => { setIsLoading(false); setUploadProgress(0); }, 500);
        } catch (err) {
          setError('Failed to parse PDF: ' + (err.message || 'Unknown error'));
          setIsLoading(false);
          setUploadProgress(0);
        }
      };
      reader.onerror = () => { setError('Failed to read file'); setIsLoading(false); };
      reader.readAsArrayBuffer(file);
    } catch (error) {
      setError('Failed to upload PDF');
      setIsLoading(false);
    }
  };

  // Handle drag and drop
  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) handleFileUpload(e.dataTransfer.files[0]);
  }, []);

  // Handle image upload
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file || !file.type.startsWith('image/')) {
      setError('Please select a valid image file');
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const newImage = {
          id: Date.now(),
          src: event.target.result,
          x: 100,
          y: 100,
          width: Math.min(img.width, 300),
          height: Math.min(img.height, 300) * (img.height / img.width),
          page: currentPage,
        };
        setInsertedImages([...insertedImages, newImage]);
        saveToHistory([...elements, { ...newImage, type: 'image' }]);
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  // Render page
  const renderPage = useCallback(async () => {
    if (!pdfDoc || !canvasRef.current) return;
    const page = await pdfDoc.getPage(currentPage);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const viewport = page.getViewport({ scale, rotation: pageRotation });
    canvas.height = viewport.height;
    canvas.width = viewport.width;
    await page.render({ canvasContext: ctx, viewport: viewport }).promise;
    
    // Apply rotation to canvas
    ctx.save();
    if (pageRotation !== 0) {
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((pageRotation * Math.PI) / 180);
      ctx.translate(-canvas.width / 2, -canvas.height / 2);
    }
    
    // Render elements
    elements.forEach((el) => { 
      if (el.page === currentPage) drawElement(ctx, el, scale); 
    });
    
    // Render inserted images
    insertedImages.forEach((img) => {
      if (img.page === currentPage) {
        const imageObj = new Image();
        imageObj.src = img.src;
        ctx.drawImage(imageObj, img.x * scale, img.y * scale, img.width * scale, img.height * scale);
      }
    });
    
    if (currentShape) drawElement(ctx, currentShape, scale, true);
    if (selectedElement) {
      const el = elements.find(e => e.id === selectedElement);
      if (el && el.page === currentPage) drawSelectionHandles(ctx, el, scale);
    }
    ctx.restore();
  }, [pdfDoc, currentPage, scale, elements, currentShape, selectedElement, pageRotation, insertedImages]);

  // Draw element
  const drawElement = (ctx, el, s, isPreview = false) => {
    ctx.save();
    ctx.globalAlpha = el.opacity || opacity;
    switch (el.type) {
      case 'text':
        ctx.fillStyle = el.fillColor;
        ctx.font = `${el.fontSize * s}px ${el.fontFamily}`;
        ctx.fillText(el.text, el.x * s, el.y * s);
        break;
      case 'rectangle':
        ctx.fillStyle = el.fillColor + (isPreview ? '80' : '');
        ctx.strokeStyle = el.strokeColor;
        ctx.lineWidth = el.strokeWidth * s;
        ctx.fillRect(el.x * s, el.y * s, el.width * s, el.height * s);
        if (el.strokeWidth > 0) ctx.strokeRect(el.x * s, el.y * s, el.width * s, el.height * s);
        break;
      case 'circle':
        ctx.fillStyle = el.fillColor + (isPreview ? '80' : '');
        ctx.strokeStyle = el.strokeColor;
        ctx.lineWidth = el.strokeWidth * s;
        ctx.beginPath();
        ctx.ellipse((el.x + el.width/2) * s, (el.y + el.height/2) * s, (el.width/2) * s, (el.height/2) * s, 0, 0, Math.PI * 2);
        ctx.fill();
        if (el.strokeWidth > 0) ctx.stroke();
        break;
      case 'line':
        ctx.strokeStyle = el.strokeColor;
        ctx.lineWidth = el.strokeWidth * s;
        ctx.beginPath();
        ctx.moveTo(el.x * s, el.y * s);
        ctx.lineTo((el.x + el.width) * s, (el.y + el.height) * s);
        ctx.stroke();
        break;
      case 'arrow':
        ctx.strokeStyle = el.strokeColor;
        ctx.fillStyle = el.strokeColor;
        ctx.lineWidth = el.strokeWidth * s;
        const endX = (el.x + el.width) * s, endY = (el.y + el.height) * s, startX = el.x * s, startY = el.y * s;
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(endX, endY);
        ctx.stroke();
        const angle = Math.atan2(endY - startY, endX - startX);
        const headLen = 15 * s;
        ctx.beginPath();
        ctx.moveTo(endX, endY);
        ctx.lineTo(endX - headLen * Math.cos(angle - Math.PI/6), endY - headLen * Math.sin(angle - Math.PI/6));
        ctx.lineTo(endX - headLen * Math.cos(angle + Math.PI/6), endY - headLen * Math.sin(angle + Math.PI/6));
        ctx.closePath();
        ctx.fill();
        break;
      case 'draw':
        if (el.points && el.points.length > 1) {
          ctx.strokeStyle = el.strokeColor;
          ctx.lineWidth = el.strokeWidth * s;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(el.points[0].x * s, el.points[0].y * s);
          for (let i = 1; i < el.points.length; i++) ctx.lineTo(el.points[i].x * s, el.points[i].y * s);
          ctx.stroke();
        }
        break;
      case 'highlight':
        ctx.fillStyle = el.fillColor + '40';
        ctx.fillRect(el.x * s, el.y * s, el.width * s, el.height * s);
        break;
      case 'polygon':
        if (el.points && el.points.length > 2) {
          ctx.fillStyle = el.fillColor + '80';
          ctx.strokeStyle = el.strokeColor;
          ctx.lineWidth = el.strokeWidth * s;
          ctx.beginPath();
          ctx.moveTo(el.points[0].x * s, el.points[0].y * s);
          for (let i = 1; i < el.points.length; i++) ctx.lineTo(el.points[i].x * s, el.points[i].y * s);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        break;
      case 'stickyNote':
        ctx.fillStyle = '#ffeb3b';
        ctx.fillRect(el.x * s, el.y * s, 150 * s, 100 * s);
        ctx.strokeStyle = '#f9a825';
        ctx.lineWidth = 2 * s;
        ctx.strokeRect(el.x * s, el.y * s, 150 * s, 100 * s);
        ctx.fillStyle = '#000';
        ctx.font = `${12 * s}px Arial`;
        const lines = el.text ? el.text.split('\n') : ['Note'];
        lines.forEach((line, i) => {
          ctx.fillText(line.substring(0, 20), (el.x + 10) * s, (el.y + 25 + i * 15) * s);
        });
        break;
    }
    ctx.restore();
  };

  // Draw selection handles
  const drawSelectionHandles = (ctx, el, s) => {
    ctx.save();
    ctx.strokeStyle = '#2196F3';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    const bounds = getElementBounds(el);
    ctx.strokeRect(bounds.x * s, bounds.y * s, bounds.width * s, bounds.height * s);
    ctx.setLineDash([]);
    ctx.fillStyle = '#2196F3';
    const handleSize = 8;
    const handles = [
      { x: bounds.x, y: bounds.y, pos: 'nw' }, { x: bounds.x + bounds.width/2, y: bounds.y, pos: 'n' },
      { x: bounds.x + bounds.width, y: bounds.y, pos: 'ne' }, { x: bounds.x + bounds.width, y: bounds.y + bounds.height/2, pos: 'e' },
      { x: bounds.x + bounds.width, y: bounds.y + bounds.height, pos: 'se' }, { x: bounds.x + bounds.width/2, y: bounds.y + bounds.height, pos: 's' },
      { x: bounds.x, y: bounds.y + bounds.height, pos: 'sw' }, { x: bounds.x, y: bounds.y + bounds.height/2, pos: 'w' },
    ];
    handles.forEach(h => { ctx.fillRect(h.x * s - handleSize/2, h.y * s - handleSize/2, handleSize, handleSize); });
    ctx.restore();
  };

  // Get element bounds
  const getElementBounds = (el) => {
    if (el.type === 'text') return { x: el.x, y: el.y - el.fontSize, width: el.width || 100, height: el.fontSize * 1.2 };
    if (el.type === 'draw' && el.points && el.points.length > 0) {
      const xs = el.points.map(p => p.x), ys = el.points.map(p => p.y);
      return { x: Math.min(...xs), y: Math.min(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) };
    }
    if (el.type === 'polygon' && el.points && el.points.length > 0) {
      const xs = el.points.map(p => p.x), ys = el.points.map(p => p.y);
      return { x: Math.min(...xs), y: Math.min(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) };
    }
    if (el.type === 'stickyNote') return { x: el.x, y: el.y, width: 150, height: 100 };
    if (el.type === 'image') return { x: el.x, y: el.y, width: el.width, height: el.height };
    return { x: el.x, y: el.y, width: el.width || 0, height: el.height || 0 };
  };

  // Get resize handle
  const getResizeHandle = (el, coords) => {
    const bounds = getElementBounds(el);
    const handleSize = 15 / scale;
    const handles = [
      { x: bounds.x, y: bounds.y, pos: 'nw' }, { x: bounds.x + bounds.width/2, y: bounds.y, pos: 'n' },
      { x: bounds.x + bounds.width, y: bounds.y, pos: 'ne' }, { x: bounds.x + bounds.width, y: bounds.y + bounds.height/2, pos: 'e' },
      { x: bounds.x + bounds.width, y: bounds.y + bounds.height, pos: 'se' }, { x: bounds.x + bounds.width/2, y: bounds.y + bounds.height, pos: 's' },
      { x: bounds.x, y: bounds.y + bounds.height, pos: 'sw' }, { x: bounds.x, y: bounds.y + bounds.height/2, pos: 'w' },
    ];
    for (const h of handles) {
      if (Math.abs(coords.x - h.x) <= handleSize && Math.abs(coords.y - h.y) <= handleSize) return h.pos;
    }
    return null;
  };

  useEffect(() => { renderPage(); }, [renderPage]);

  // Get canvas coordinates
  const getCanvasCoords = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return { x: (e.clientX - rect.left) / scale, y: (e.clientY - rect.top) / scale };
  };

  // Handle mouse down
  const handleMouseDown = (e) => {
    const coords = getCanvasCoords(e);
    
    // Eraser tool
    if (activeTool === 'eraser') {
      for (let i = elements.length - 1; i >= 0; i--) {
        const el = elements[i];
        if (el.page === currentPage) {
          const bounds = getElementBounds(el);
          if (coords.x >= bounds.x && coords.x <= bounds.x + bounds.width && coords.y >= bounds.y && coords.y <= bounds.y + bounds.height) {
            const newElements = elements.filter(elem => elem.id !== el.id);
            setElements(newElements);
            saveToHistory(newElements);
            return;
          }
        }
      }
      return;
    }
    
    if (activeTool === 'select' && selectedElement) {
      const el = elements.find(elem => elem.id === selectedElement);
      if (el && el.page === currentPage) {
        const handle = getResizeHandle(el, coords);
        if (handle) {
          setResizing({ handle, startX: coords.x, startY: coords.y, startWidth: el.width || 100, startHeight: el.height || el.fontSize * 1.2, startElX: el.x, startElY: el.y });
          setIsDrawing(true);
          return;
        }
        const bounds = getElementBounds(el);
        if (coords.x >= bounds.x && coords.x <= bounds.x + bounds.width && coords.y >= bounds.y && coords.y <= bounds.y + bounds.height) {
          setIsDrawing(true);
          setDrawStart({ x: coords.x - bounds.x, y: coords.y - bounds.y });
          return;
        }
      }
      for (let i = elements.length - 1; i >= 0; i--) {
        const el = elements[i];
        if (el.page === currentPage) {
          const bounds = getElementBounds(el);
          if (coords.x >= bounds.x && coords.x <= bounds.x + bounds.width && coords.y >= bounds.y && coords.y <= bounds.y + bounds.height) {
            setSelectedElement(el.id);
            setIsDrawing(true);
            setDrawStart({ x: coords.x - bounds.x, y: coords.y - bounds.y });
            return;
          }
        }
      }
      setSelectedElement(null);
    } else if (activeTool === 'text') {
      setTextPosition(coords);
      setTextInput('');
      setTimeout(() => textInputRef.current?.focus(), 0);
    } else if (['rectangle', 'circle', 'line', 'arrow', 'highlight', 'polygon'].includes(activeTool)) {
      setIsDrawing(true);
      setDrawStart(coords);
      if (activeTool === 'polygon') {
        setCurrentShape({ id: 'preview', type: activeTool, x: coords.x, y: coords.y, points: [{ x: coords.x, y: coords.y }], fillColor: fillColor, strokeColor, strokeWidth, page: currentPage, opacity });
      } else {
        setCurrentShape({ id: 'preview', type: activeTool, x: coords.x, y: coords.y, width: 0, height: 0, fillColor: activeTool === 'highlight' ? '#ffff00' : fillColor, strokeColor, strokeWidth: activeTool === 'highlight' ? 0 : strokeWidth, page: currentPage, opacity });
      }
    } else if (activeTool === 'draw') {
      setIsDrawing(true);
      setDrawStart(coords);
      setCurrentShape({ id: 'preview', type: 'draw', x: coords.x, y: coords.y, points: [{ x: coords.x, y: coords.y }], strokeColor, strokeWidth, page: currentPage, opacity });
    } else if (activeTool === 'stickyNote') {
      setNotePosition(coords);
      setNoteText('');
      setShowNoteModal(true);
    }
  };

  // Handle mouse move
  const handleMouseMove = (e) => {
    const coords = getCanvasCoords(e);
    if (canvasRef.current && activeTool === 'select' && selectedElement) {
      const el = elements.find(elem => elem.id === selectedElement);
      if (el && el.page === currentPage) {
        const handle = getResizeHandle(el, coords);
        if (handle) { canvasRef.current.style.cursor = handle.replace('resize', '-resize'); return; }
        const bounds = getElementBounds(el);
        if (coords.x >= bounds.x && coords.x <= bounds.x + bounds.width && coords.y >= bounds.y && coords.y <= bounds.y + bounds.height) { canvasRef.current.style.cursor = 'move'; return; }
      }
    }
    if (canvasRef.current) canvasRef.current.style.cursor = activeTool === 'select' ? 'default' : activeTool === 'eraser' ? 'crosshair' : 'crosshair';
    if (!isDrawing) return;
    if (resizing && selectedElement) {
      const dx = coords.x - resizing.startX, dy = coords.y - resizing.startY;
      setElements(elements.map(el => {
        if (el.id !== selectedElement) return el;
        let newX = resizing.startElX, newY = resizing.startElY, newWidth = resizing.startWidth, newHeight = resizing.startHeight;
        switch (resizing.handle) {
          case 'se': newWidth = Math.max(20, resizing.startWidth + dx); newHeight = Math.max(20, resizing.startHeight + dy); break;
          case 'sw': newX = resizing.startElX + dx; newWidth = Math.max(20, resizing.startWidth - dx); newHeight = Math.max(20, resizing.startHeight + dy); break;
          case 'ne': newY = resizing.startElY + dy; newWidth = Math.max(20, resizing.startWidth + dx); newHeight = Math.max(20, resizing.startHeight - dy); break;
          case 'nw': newX = resizing.startElX + dx; newY = resizing.startElY + dy; newWidth = Math.max(20, resizing.startWidth - dx); newHeight = Math.max(20, resizing.startHeight - dy); break;
          case 'n': newY = resizing.startElY + dy; newHeight = Math.max(20, resizing.startHeight - dy); break;
          case 's': newHeight = Math.max(20, resizing.startHeight + dy); break;
          case 'e': newWidth = Math.max(20, resizing.startWidth + dx); break;
          case 'w': newX = resizing.startElX + dx; newWidth = Math.max(20, resizing.startWidth - dx); break;
        }
        return { ...el, x: newX, y: newY, width: newWidth, height: newHeight };
      }));
      return;
    }
    if (activeTool === 'select' && selectedElement) {
      setElements(elements.map(el => el.id === selectedElement ? { ...el, x: coords.x - drawStart.x, y: coords.y - drawStart.y } : el));
    } else if (currentShape) {
      if (currentShape.type === 'draw') setCurrentShape({ ...currentShape, points: [...currentShape.points, { x: coords.x, y: coords.y }] });
      else if (currentShape.type === 'polygon') setCurrentShape({ ...currentShape, points: [...currentShape.points, { x: coords.x, y: coords.y }] });
      else {
        const width = coords.x - drawStart.x, height = coords.y - drawStart.y;
        setCurrentShape({ ...currentShape, width, height, x: width < 0 ? coords.x : drawStart.x, y: height < 0 ? coords.y : drawStart.y, width: Math.abs(width), height: Math.abs(height) });
      }
    }
  };

  // Handle mouse up
  const handleMouseUp = () => {
    setIsDrawing(false);
    setResizing(null);
    if (currentShape && (currentShape.width > 5 || currentShape?.height > 5 || currentShape?.points?.length > 2 || (currentShape.type === 'polygon' && currentShape.points?.length > 2))) {
      const newElement = { ...currentShape, id: Date.now() };
      const newElements = [...elements, newElement];
      setElements(newElements);
      saveToHistory(newElements);
    }
    setCurrentShape(null);
  };

  // Add text
  const addText = () => {
    if (!textInput.trim() || !textPosition) return;
    const newElement = { id: Date.now(), type: 'text', x: textPosition.x, y: textPosition.y, text: textInput, fontSize, fontFamily, fillColor, width: textInput.length * fontSize * 0.6, page: currentPage, opacity };
    const newElements = [...elements, newElement];
    setElements(newElements);
    saveToHistory(newElements);
    setTextInput('');
    setTextPosition(null);
    setActiveTool('select');
  };

  // Add sticky note
  const addStickyNote = () => {
    if (!noteText.trim() || !notePosition) return;
    const newElement = { id: Date.now(), type: 'stickyNote', x: notePosition.x, y: notePosition.y, text: noteText, page: currentPage, opacity };
    const newElements = [...elements, newElement];
    setElements(newElements);
    saveToHistory(newElements);
    setNoteText('');
    setNotePosition(null);
    setShowNoteModal(false);
    setActiveTool('select');
  };

  // Update element
  const updateElement = (id, updates) => {
    const newElements = elements.map(el => el.id === id ? { ...el, ...updates } : el);
    setElements(newElements);
    saveToHistory(newElements);
  };

  // Delete element
  const deleteElement = (id) => {
    const newElements = elements.filter(el => el.id !== id);
    setElements(newElements);
    saveToHistory(newElements);
    setSelectedElement(null);
  };

  // Save PDF
  const savePdf = async () => {
    if (!originalPdfBuffer) {
      setError('No PDF data found. Please re-upload the file.');
      return;
    }
    setIsLoading(true);
    try {
      // Create a fresh copy from the original buffer
      const freshBytes = new Uint8Array(originalPdfBuffer.slice(0));
      
      // Validate PDF header
      const pdfHeader = String.fromCharCode.apply(null, freshBytes.slice(0, 8));
      if (!pdfHeader.startsWith('%PDF-')) {
        throw new Error('Invalid PDF file format. Please re-upload the original PDF.');
      }
      
      const pdfDocLib = await PDFDocument.load(freshBytes);
      const pages = pdfDocLib.getPages();
      if (pages.length === 0) {
        throw new Error('PDF has no pages');
      }
      const font = await pdfDocLib.embedFont(StandardFonts.Helvetica);
      const hexToRgb = (hex) => ({ r: parseInt(hex.slice(1,3),16)/255, g: parseInt(hex.slice(3,5),16)/255, b: parseInt(hex.slice(5,7),16)/255 });
      
      // Apply rotation to pages (only to the currently edited page)
      if (pageRotation !== 0 && currentPage <= pages.length) {
        const page = pages[currentPage - 1];
        const currentRotation = page.getRotation().angle;
        page.setRotation(degrees(currentRotation + pageRotation));
      }
      
      // Save elements to PDF
      for (const el of elements) {
        if (el.page < 1 || el.page > pages.length) continue;
        const page = pages[el.page - 1];
        const { width: pageWidth, height } = page.getSize();
        
        try {
          if (el.type === 'text') {
            const { r, g, b } = hexToRgb(el.fillColor || '#000000');
            page.drawText(el.text, { 
              x: el.x, 
              y: height - el.y, 
              size: el.fontSize || 16, 
              font, 
              color: rgb(r, g, b) 
            });
          } else if (el.type === 'rectangle') {
            const { r, g, b } = hexToRgb(el.fillColor || '#ff0000');
            page.drawRectangle({ 
              x: el.x, 
              y: height - el.y - (el.height || 0), 
              width: el.width || 100, 
              height: el.height || 50, 
              borderWidth: el.strokeWidth || 2,
              borderColor: el.strokeColor ? rgb(...Object.values(hexToRgb(el.strokeColor))) : rgb(0, 0, 0),
              color: rgb(r, g, b)
            });
          } else if (el.type === 'circle') {
            const { r, g, b } = hexToRgb(el.fillColor || '#ff0000');
            page.drawEllipse({ 
              x: el.x + (el.width || 50) / 2, 
              y: height - el.y - (el.height || 50) / 2, 
              xScale: (el.width || 50) / 2, 
              yScale: (el.height || 50) / 2, 
              color: rgb(r, g, b) 
            });
          } else if (el.type === 'line') {
            const { r, g, b } = hexToRgb(el.strokeColor || '#000000');
            page.drawLine({ 
              start: { x: el.x, y: height - el.y }, 
              end: { x: el.x + (el.width || 100), y: height - el.y - (el.height || 0) }, 
              thickness: el.strokeWidth || 2, 
              color: rgb(r, g, b) 
            });
          } else if (el.type === 'arrow') {
            const { r, g, b } = hexToRgb(el.strokeColor || '#000000');
            const endX = el.x + (el.width || 100);
            const endY = height - el.y - (el.height || 0);
            const startY = height - el.y;
            // Draw line
            page.drawLine({ 
              start: { x: el.x, y: startY }, 
              end: { x: endX, y: endY }, 
              thickness: el.strokeWidth || 2, 
              color: rgb(r, g, b) 
            });
            // Draw arrowhead
            const angle = Math.atan2(endY - startY, endX - el.x);
            const headLen = 15;
            page.drawLine({
              start: { x: endX, y: endY },
              end: { x: endX - headLen * Math.cos(angle - Math.PI/6), y: endY - headLen * Math.sin(angle - Math.PI/6) },
              thickness: el.strokeWidth || 2,
              color: rgb(r, g, b)
            });
            page.drawLine({
              start: { x: endX, y: endY },
              end: { x: endX - headLen * Math.cos(angle + Math.PI/6), y: endY - headLen * Math.sin(angle + Math.PI/6) },
              thickness: el.strokeWidth || 2,
              color: rgb(r, g, b)
            });
          } else if (el.type === 'draw' && el.points && el.points.length > 1) {
            const { r, g, b } = hexToRgb(el.strokeColor || '#000000');
            for (let i = 0; i < el.points.length - 1; i++) {
              page.drawLine({ 
                start: { x: el.points[i].x, y: height - el.points[i].y }, 
                end: { x: el.points[i+1].x, y: height - el.points[i+1].y }, 
                thickness: el.strokeWidth || 2, 
                color: rgb(r, g, b) 
              });
            }
          } else if (el.type === 'highlight') {
            const { r, g, b } = hexToRgb(el.fillColor || '#ffff00');
            page.drawRectangle({ 
              x: el.x, 
              y: height - el.y - (el.height || 50), 
              width: el.width || 100, 
              height: el.height || 50, 
              color: rgb(r, g, b)
            });
          } else if (el.type === 'polygon' && el.points && el.points.length > 2) {
            const { r, g, b } = hexToRgb(el.fillColor || '#ff0000');
            // Draw polygon as filled shape using lines
            for (let i = 0; i < el.points.length - 1; i++) {
              page.drawLine({ 
                start: { x: el.points[i].x, y: height - el.points[i].y }, 
                end: { x: el.points[i+1].x, y: height - el.points[i+1].y }, 
                thickness: el.strokeWidth || 2, 
                color: rgb(r, g, b) 
              });
            }
            // Close the polygon
            page.drawLine({
              start: { x: el.points[el.points.length - 1].x, y: height - el.points[el.points.length - 1].y },
              end: { x: el.points[0].x, y: height - el.points[0].y },
              thickness: el.strokeWidth || 2,
              color: rgb(r, g, b)
            });
          } else if (el.type === 'stickyNote') {
            const { r, g, b } = hexToRgb('#ffeb3b');
            page.drawRectangle({
              x: el.x,
              y: height - el.y - 100,
              width: 150,
              height: 100,
              color: rgb(r, g, b)
            });
            // Add note text if available
            if (el.text) {
              page.drawText(el.text.substring(0, 30), {
                x: el.x + 10,
                y: height - el.y - 80,
                size: 10,
                font,
                color: rgb(0, 0, 0)
              });
            }
          }
        } catch (elError) {
          console.error('Error saving element:', el.type, elError);
        }
      }
      
      const modifiedPdfBytes = await pdfDocLib.save();
      const blob = new Blob([modifiedPdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'edited_' + (pdfFile || 'document.pdf');
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) { 
      console.error('Save PDF error:', error);
      setError('Error saving PDF: ' + error.message); 
    }
    setIsLoading(false);
  };

  // Handle action tool
  const handleActionTool = (action) => {
    switch (action) {
      case 'undo': undo(); break;
      case 'redo': redo(); break;
      case 'print': printPdf(); break;
      case 'rotate': rotatePage(); break;
      case 'thumbnails': setShowThumbnails(!showThumbnails); break;
      case 'crop': setShowCrop(!showCrop); break;
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'z') { e.preventDefault(); undo(); }
        if (e.key === 'y') { e.preventDefault(); redo(); }
        if (e.key === 'p') { e.preventDefault(); printPdf(); }
        if (e.key === 'r') { e.preventDefault(); rotatePage(); }
      }
      if (!e.ctrlKey && !e.metaKey) {
        const tool = tools.find(t => t.shortcut === e.key.toUpperCase());
        if (tool) setActiveTool(tool.id);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo, printPdf, rotatePage]);

  const selectedEl = elements.find(el => el.id === selectedElement);

  return (
    <div className="app">
      <div className="menu-bar">
        <div className="menu-left">
          <div className="logo">
            <span className="logo-icon">📄</span>
            <span className="logo-text">PDF Editor</span>
          </div>
          <div className="menu-items">
            <input type="file" ref={fileInputRef} onChange={(e) => handleFileUpload(e.target.files[0])} accept=".pdf" style={{ display: 'none' }} />
            <input type="file" ref={imageInputRef} onChange={handleImageUpload} accept="image/*" style={{ display: 'none' }} />
            <button className="menu-btn" onClick={() => fileInputRef.current?.click()}>
              <span className="btn-icon">{Icons.folder}</span>
              Open
            </button>
            {pdfDoc && <>
              <button className="menu-btn" onClick={savePdf}>
                <span className="btn-icon">{Icons.download}</span>
                Save
              </button>
              <button className="menu-btn" onClick={() => { setElements([]); setInsertedImages([]); saveToHistory([]); }}>
                <span className="btn-icon">{Icons.trash}</span>
                Clear
              </button>
            </>}
          </div>
        </div>
        <div className="menu-center">
          {pdfDoc && <div className="page-nav">
            <button onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} disabled={currentPage <= 1}>{Icons.left}</button>
            <span>{currentPage} / {totalPages}</span>
            <button onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))} disabled={currentPage >= totalPages}>{Icons.right}</button>
          </div>}
        </div>
        <div className="menu-right">
          {pdfDoc && <div className="zoom-controls">
            <button onClick={() => setScale(Math.max(0.25, scale - 0.25))}>{Icons.minus}</button>
            <span>{Math.round(scale * 100)}%</span>
            <button onClick={() => setScale(Math.min(3, scale + 0.25))}>{Icons.plus}</button>
          </div>}
          <button className="menu-btn" onClick={() => setShowSidebar(!showSidebar)}>
            {showSidebar ? Icons.panelClose : Icons.panelOpen}
          </button>
        </div>
      </div>
      
      {pdfDoc && <div className="toolbar">
        {/* Edit Actions */}
        <div className="tool-group">
          {actionTools.slice(0, 2).map(tool => (
            <button 
              key={tool.id} 
              className="tool-btn" 
              onClick={() => handleActionTool(tool.action)}
              title={`${tool.label} (${tool.shortcut})`}
              disabled={(tool.id === 'undo' && historyIndex <= 0) || (tool.id === 'redo' && historyIndex >= history.length - 1)}
            >
              <span className="tool-icon">{tool.icon}</span>
            </button>
          ))}
        </div>
        
        <div className="toolbar-divider"></div>
        
        {/* Drawing Tools */}
        <div className="tool-group">
          {tools.map(tool => (
            <button 
              key={tool.id} 
              className={`tool-btn ${activeTool === tool.id ? 'active' : ''}`} 
              onClick={() => {
                if (tool.id === 'image') {
                  imageInputRef.current?.click();
                } else {
                  setActiveTool(tool.id);
                }
              }}
              title={`${tool.label} (${tool.shortcut})`}
            >
              <span className="tool-icon">{tool.icon}</span>
            </button>
          ))}
        </div>
        
        <div className="toolbar-divider"></div>
        
        {/* Page Actions */}
        <div className="tool-group">
          {actionTools.slice(2).map(tool => (
            <button 
              key={tool.id} 
              className={`tool-btn ${tool.action === 'thumbnails' && showThumbnails ? 'active' : ''}`}
              onClick={() => handleActionTool(tool.action)}
              title={`${tool.label} (${tool.shortcut})`}
            >
              <span className="tool-icon">{tool.icon}</span>
            </button>
          ))}
        </div>
        
        <div className="toolbar-divider"></div>
        
        {/* Settings */}
        <div className="tool-group settings">
          <div className="setting">
            <label>Fill</label>
            <input type="color" value={fillColor} onChange={e => setFillColor(e.target.value)} />
          </div>
          <div className="setting">
            <label>Stroke</label>
            <input type="color" value={strokeColor} onChange={e => setStrokeColor(e.target.value)} />
          </div>
          <div className="setting">
            <label>Size</label>
            <input type="number" value={fontSize} onChange={e => setFontSize(parseInt(e.target.value) || 16)} min="8" max="200" />
          </div>
          <div className="setting">
            <label>Width</label>
            <input type="number" value={strokeWidth} onChange={e => setStrokeWidth(parseInt(e.target.value) || 2)} min="1" max="20" />
          </div>
          <div className="setting">
            <label>Opacity</label>
            <input type="range" min="0.1" max="1" step="0.1" value={opacity} onChange={e => setOpacity(parseFloat(e.target.value))} />
            <span className="opacity-value">{Math.round(opacity * 100)}%</span>
          </div>
          <div className="setting">
            <label>Font</label>
            <select value={fontFamily} onChange={e => setFontFamily(e.target.value)}>
              <option value="Arial">Arial</option>
              <option value="Times New Roman">Times</option>
              <option value="Courier New">Courier</option>
              <option value="Georgia">Georgia</option>
              <option value="Verdana">Verdana</option>
            </select>
          </div>
        </div>
      </div>}
      
      {/* Text Input Modal */}
      {textPosition && <div className="text-modal" style={{ left: textPosition.x * scale, top: textPosition.y * scale }}>
        <input 
          ref={textInputRef} 
          type="text" 
          value={textInput} 
          onChange={e => setTextInput(e.target.value)} 
          onKeyDown={e => e.key === 'Enter' && addText()} 
          placeholder="Enter text..." 
          autoFocus 
        />
        <div className="text-modal-actions">
          <button onClick={addText}>{Icons.check} Add</button>
          <button onClick={() => { setTextPosition(null); setTextInput(''); }}>{Icons.close} Cancel</button>
        </div>
      </div>}
      
      {/* Sticky Note Modal */}
      {showNoteModal && <div className="text-modal note-modal" style={{ left: notePosition?.x * scale || 100, top: notePosition?.y * scale || 100 }}>
        <textarea 
          value={noteText} 
          onChange={e => setNoteText(e.target.value)} 
          placeholder="Enter note..."
          rows={4}
          autoFocus 
        />
        <div className="text-modal-actions">
          <button onClick={addStickyNote}>{Icons.check} Add Note</button>
          <button onClick={() => { setShowNoteModal(false); setNoteText(''); setNotePosition(null); }}>{Icons.close} Cancel</button>
        </div>
      </div>}
      
      {/* Error Banner */}
      {error && <div className="error-banner">
        <span>{Icons.warning} {error}</span>
        <button onClick={() => setError(null)}>{Icons.close}</button>
      </div>}
      
      {/* Loading Overlay */}
      {isLoading && <div className="loading-overlay">
        <div className="loading-card">
          <div className="loading-spinner"></div>
          <p>Processing...</p>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: uploadProgress + '%' }}></div>
          </div>
          <p>{uploadProgress}%</p>
        </div>
      </div>}
      
      <div className="main-content">
        {/* Thumbnails Panel */}
        {showThumbnails && pdfDoc && (
          <div className="thumbnails-panel">
            <h3>Pages</h3>
            <div className="thumbnails-list">
              {Array.from({ length: totalPages }, (_, i) => (
                <div 
                  key={i + 1} 
                  className={`thumbnail ${currentPage === i + 1 ? 'active' : ''}`}
                  onClick={() => setCurrentPage(i + 1)}
                >
                  <span className="thumbnail-number">{i + 1}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Upload Area */}
        {!pdfDoc ? (
          <div 
            className={`upload-area ${dragActive ? 'drag-active' : ''}`} 
            onDragEnter={handleDrag} 
            onDragLeave={handleDrag} 
            onDragOver={handleDrag} 
            onDrop={handleDrop}
          >
            <div className="upload-content">
              <span className="upload-icon">📄</span>
              <h2>Drop your PDF here</h2>
              <p>or click to browse</p>
              <button className="btn btn-primary btn-large" onClick={() => fileInputRef.current?.click()}>
                {Icons.upload} Choose PDF File
              </button>
              <div className="features">
                <div className="feature">
                  <span>{Icons.pencil}</span> Add Text & Shapes
                </div>
                <div className="feature">
                  <span>{Icons.image}</span> Insert Images
                </div>
                <div className="feature">
                  <span>{Icons.stickyNote}</span> Add Notes
                </div>
                <div className="feature">
                  <span>{Icons.highlight}</span> Highlight Content
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="canvas-container">
              <canvas 
                ref={canvasRef} 
                onMouseDown={handleMouseDown} 
                onMouseMove={handleMouseMove} 
                onMouseUp={handleMouseUp} 
                onMouseLeave={handleMouseUp}
                style={{ cursor: activeTool === 'select' ? 'default' : 'crosshair' }} 
              />
            </div>
            
            {/* Sidebar */}
            {showSidebar && (
              <div className="sidebar">
                <h3>Elements ({elements.filter(e => e.page === currentPage).length})</h3>
                
                {selectedEl && (
                  <div className="element-editor">
                    <h4>Edit {selectedEl.type}</h4>
                    {selectedEl.type === 'text' && (
                      <div className="edit-row">
                        <input 
                          type="text" 
                          value={selectedEl.text} 
                          onChange={e => updateElement(selectedEl.id, { text: e.target.value })} 
                        />
                      </div>
                    )}
                    <div className="edit-row">
                      <label>Fill:</label>
                      <input 
                        type="color" 
                        value={selectedEl.fillColor || '#000000'} 
                        onChange={e => updateElement(selectedEl.id, { fillColor: e.target.value })} 
                      />
                    </div>
                    {selectedEl.type !== 'text' && selectedEl.type !== 'highlight' && (
                      <div className="edit-row">
                        <label>Stroke:</label>
                        <input 
                          type="color" 
                          value={selectedEl.strokeColor || '#000000'} 
                          onChange={e => updateElement(selectedEl.id, { strokeColor: e.target.value })} 
                        />
                      </div>
                    )}
                    {selectedEl.width !== undefined && (
                      <div className="edit-row">
                        <label>Width:</label>
                        <input 
                          type="number" 
                          value={Math.round(selectedEl.width)} 
                          onChange={e => updateElement(selectedEl.id, { width: parseInt(e.target.value) })} 
                        />
                      </div>
                    )}
                    {selectedEl.height !== undefined && (
                      <div className="edit-row">
                        <label>Height:</label>
                        <input 
                          type="number" 
                          value={Math.round(selectedEl.height)} 
                          onChange={e => updateElement(selectedEl.id, { height: parseInt(e.target.value) })} 
                        />
                      </div>
                    )}
                    <div className="edit-row">
                      <label>Opacity:</label>
                      <input 
                        type="range" 
                        min="0.1" 
                        max="1" 
                        step="0.1" 
                        value={selectedEl.opacity || 1} 
                        onChange={e => updateElement(selectedEl.id, { opacity: parseFloat(e.target.value) })} 
                      />
                      <span>{Math.round((selectedEl.opacity || 1) * 100)}%</span>
                    </div>
                    <button className="btn btn-danger" onClick={() => deleteElement(selectedEl.id)}>
                      {Icons.trash} Delete
                    </button>
                  </div>
                )}
                
                <div className="elements-list">
                  {elements.filter(e => e.page === currentPage).map(el => (
                    <div 
                      key={el.id} 
                      className={`element-item ${selectedElement === el.id ? 'selected' : ''}`}
                      onClick={() => setSelectedElement(el.id)}
                    >
                      <span className="element-type">
                        {el.type === 'text' ? Icons.text : 
                         el.type === 'rectangle' ? Icons.rectangle : 
                         el.type === 'circle' ? Icons.circle : 
                         el.type === 'line' ? Icons.line : 
                         el.type === 'arrow' ? Icons.arrow : 
                         el.type === 'draw' ? Icons.draw :
                         el.type === 'highlight' ? Icons.highlight :
                         el.type === 'polygon' ? Icons.polygon :
                         el.type === 'stickyNote' ? Icons.stickyNote :
                         el.type === 'image' ? Icons.image : Icons.info}
                      </span>
                      <span className="element-name">
                        {el.type === 'text' ? el.text.substring(0, 15) : el.type}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default App;
