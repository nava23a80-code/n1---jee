
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { QuestionLog, Subject } from './types';
import { GoogleGenAI } from "@google/genai";

const App: React.FC = () => {
  const [logs, setLogs] = useState<QuestionLog[]>(() => {
    const saved = localStorage.getItem('jee_logs');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [currentQuestion, setCurrentQuestion] = useState<number>(1);
  const [currentSubject, setCurrentSubject] = useState<Subject>(Subject.Math);
  const [timerActive, setTimerActive] = useState<boolean>(false);
  const [seconds, setSeconds] = useState<number>(0);
  const [analysis, setAnalysis] = useState<string>('');
  const [isLoadingAnalysis, setIsLoadingAnalysis] = useState<boolean>(false);

  // Use ReturnType<typeof setInterval> to avoid NodeJS namespace error in browser environment
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Persistence
  useEffect(() => {
    localStorage.setItem('jee_logs', JSON.stringify(logs));
  }, [logs]);

  // Timer logic
  useEffect(() => {
    if (timerActive) {
      timerRef.current = setInterval(() => {
        setSeconds(s => s + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerActive]);

  const handleStart = () => {
    setTimerActive(true);
  };

  const handleStopAndSave = () => {
    if (seconds === 0) return;

    const newLog: QuestionLog = {
      id: Date.now().toString(),
      questionNumber: currentQuestion,
      timeInSeconds: seconds,
      timestamp: Date.now(),
      subject: currentSubject
    };

    setLogs(prev => [newLog, ...prev]);
    setTimerActive(false);
    setSeconds(0);
    setCurrentQuestion(prev => prev + 1);
  };

  const handleClear = () => {
    if (window.confirm("Format data disk C:\\? Just kidding. Delete all logs?")) {
      setLogs([]);
      setCurrentQuestion(1);
    }
  };

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getGeminiAdvice = async () => {
    if (logs.length === 0) return;
    setIsLoadingAnalysis(true);
    try {
      // Use the API key directly from process.env.API_KEY as per GenAI SDK guidelines
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const stats = logs.map(l => `Q${l.questionNumber}(${l.subject}): ${l.timeInSeconds}s`).join(', ');
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `I am preparing for JEE. Here are my question solving times: ${stats}. Give me a short, motivating, 90s-style feedback in 3 sentences max.`
      });
      setAnalysis(response.text || 'No advice found. Keep hacking!');
    } catch (e) {
      setAnalysis('ERROR: NO MODEM CONNECTION. Try again later.');
    } finally {
      setIsLoadingAnalysis(false);
    }
  };

  return (
    <div className="min-h-screen p-4 flex flex-col items-center">
      {/* Main Window */}
      <div className="win95-border w-full max-w-2xl mb-8">
        <div className="title-bar">
          <div className="flex items-center gap-1">
            <span className="text-sm">⏱️</span>
            <span>JEE Time Tracker v1.0</span>
          </div>
          <div className="flex gap-1">
            <button className="win95-button text-xs py-0">_</button>
            <button className="win95-button text-xs py-0">□</button>
            <button className="win95-button text-xs py-0 bg-red-200">X</button>
          </div>
        </div>
        
        <div className="p-4 bg-[#c0c0c0]">
          <div className="mb-4">
            <marquee className="text-sm p-1">CRACK JEE 2024! PRACTICE MAKES PERFECT! SPEED IS KEY!</marquee>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Control Panel */}
            <div className="win95-border p-4 bg-[#c0c0c0]">
              <h2 className="font-bold mb-2 border-b border-gray-600">Question Input</h2>
              <div className="flex flex-col gap-3">
                <div className="flex justify-between items-center">
                  <label>Subject:</label>
                  <select 
                    className="win95-inset px-1 text-sm outline-none"
                    value={currentSubject}
                    onChange={(e) => setCurrentSubject(e.target.value as Subject)}
                  >
                    <option value={Subject.Math}>Math.exe</option>
                    <option value={Subject.Physics}>Physics.dll</option>
                    <option value={Subject.Chemistry}>Chemistry.com</option>
                  </select>
                </div>
                <div className="flex justify-between items-center">
                  <label>Q Number:</label>
                  <input 
                    type="number" 
                    className="win95-inset w-20 px-1 text-sm outline-none"
                    value={currentQuestion}
                    onChange={(e) => setCurrentQuestion(parseInt(e.target.value) || 1)}
                  />
                </div>
                <div className="win95-inset p-4 text-center mt-2">
                  <div className="text-4xl font-mono text-green-700 bg-black p-2 rounded shadow-inner">
                    {formatTime(seconds)}
                  </div>
                </div>
                <div className="flex gap-2 mt-2">
                  {!timerActive ? (
                    <button onClick={handleStart} className="win95-button flex-1 font-bold text-green-800">START</button>
                  ) : (
                    <button onClick={handleStopAndSave} className="win95-button flex-1 font-bold text-red-800">STOP & LOG</button>
                  )}
                  <button onClick={() => { setSeconds(0); setTimerActive(false); }} className="win95-button">RESET</button>
                </div>
              </div>
            </div>

            {/* Statistics */}
            <div className="win95-border p-4 bg-[#c0c0c0]">
              <h2 className="font-bold mb-2 border-b border-gray-600">Quick Stats</h2>
              <div className="text-sm space-y-2">
                <div className="flex justify-between">
                  <span>Total Solved:</span>
                  <span className="font-mono">{logs.length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Avg Time:</span>
                  <span className="font-mono">
                    {logs.length > 0 
                      ? formatTime(Math.round(logs.reduce((acc, l) => acc + l.timeInSeconds, 0) / logs.length))
                      : '00:00'}
                  </span>
                </div>
                <div className="mt-4 p-2 bg-yellow-50 border border-gray-400 text-xs italic">
                  Tip: Aim for &lt; 2:00 per question!
                </div>
                <button 
                  onClick={getGeminiAdvice} 
                  disabled={isLoadingAnalysis}
                  className="win95-button w-full mt-2 text-xs"
                >
                  {isLoadingAnalysis ? 'DIALING...' : 'GET AI COACH TIPS'}
                </button>
              </div>
            </div>
          </div>

          {/* Analysis View */}
          {analysis && (
            <div className="win95-border mt-4 p-4 bg-white">
              <h3 className="text-blue-800 font-bold text-xs mb-1 underline">AI COACH REPORT.LOG</h3>
              <p className="text-sm font-mono leading-tight">{analysis}</p>
            </div>
          )}

          {/* Log Table */}
          <div className="win95-border mt-4">
            <div className="bg-[#808080] text-white px-2 py-1 text-xs font-bold">Activity Log</div>
            <div className="win95-inset max-h-60 overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-gray-200 border-b border-gray-400">
                  <tr>
                    <th className="p-1 border-r border-gray-400">#</th>
                    <th className="p-1 border-r border-gray-400">Subject</th>
                    <th className="p-1 border-r border-gray-400">Time</th>
                    <th className="p-1">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-4 text-center text-gray-400">No logs found in database.</td>
                    </tr>
                  ) : (
                    logs.map((log) => (
                      <tr key={log.id} className="border-b border-gray-200 hover:bg-blue-100">
                        <td className="p-1 border-r border-gray-200">{log.questionNumber}</td>
                        <td className="p-1 border-r border-gray-200">{log.subject}</td>
                        <td className="p-1 border-r border-gray-200 font-mono">{formatTime(log.timeInSeconds)}</td>
                        <td className="p-1">{new Date(log.timestamp).toLocaleTimeString()}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
          
          <div className="flex justify-end gap-2 mt-4">
            <button onClick={handleClear} className="win95-button text-sm text-red-600">CLEAR ALL</button>
            <button className="win95-button text-sm">EXPORT CSV</button>
          </div>
        </div>
      </div>

      <div className="win95-border px-2 py-1 flex gap-2 items-center bg-[#c0c0c0] w-full max-w-2xl text-xs">
        <button className="win95-button px-4 font-bold flex items-center gap-1">
          <div className="w-3 h-3 bg-blue-800 rounded-sm"></div> Start
        </button>
        <div className="win95-inset px-2 py-0.5 flex-1 overflow-hidden whitespace-nowrap">
          C:\JEE_TOOLS\TIME_TRACKER.EXE
        </div>
        <div className="win95-inset px-2 py-0.5 font-mono">
          {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>

      <footer className="mt-8 text-white text-[10px] text-center opacity-50">
        &copy; 1995-1998 Microsoft (Not really). JEE Time Tracker for Wizards.
      </footer>
    </div>
  );
};

export default App;
