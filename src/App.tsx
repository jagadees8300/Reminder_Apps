import React, { useState, useEffect, useRef } from 'react';

interface Reminder {
  id: string;
  text: string;
  time: Date | null; // null = time not set
}

const App: React.FC = () => {
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [isFastMode, setIsFastMode] = useState<boolean>(false);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [inputText, setInputText] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');

  const isFastModeRef = useRef(isFastMode);
  useEffect(() => {
    isFastModeRef.current = isFastMode;
  }, [isFastMode]);

  // Update current time every second
  useEffect(() => {
    const interval = setInterval(() => {
      if (isFastModeRef.current) {
        setCurrentTime(prev => new Date(prev.getTime() + 60 * 1000));
      } else {
        setCurrentTime(new Date());
      }
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Add reminder (time can be unset)
  const handleAddReminder = () => {
    if (!inputText.trim()) return;

    let reminderTime: Date | null = null;
    if (selectedTime) {
      const [hours, minutes] = selectedTime.split(':').map(Number);
      const now = new Date();
      reminderTime = new Date(now);
      reminderTime.setHours(hours, minutes, 0, 0);

      // If in normal mode and time is in the past, move to next day
      if (!isFastMode && reminderTime <= now) {
        reminderTime.setDate(reminderTime.getDate() + 1);
      }
    }

    setReminders([
      ...reminders,
      { id: Date.now().toString(), text: inputText, time: reminderTime },
    ]);

    setInputText('');
    setSelectedTime('');
  };

  // Delete a reminder
  const deleteReminder = (id: string) => {
    setReminders(reminders.filter(r => r.id !== id));
  };

  const formatTime = (date: Date): string => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-100 py-10 px-4">
      <div className="max-w-md mx-auto">
        <h1 className="text-3xl font-bold text-center text-gray-800 mb-8 tracking-tight">
          Reminder App
        </h1>

        {/* Live Red Clock */}
        <div
          onClick={() => setIsFastMode(!isFastMode)}
          className={`text-4xl font-mono font-bold text-center cursor-pointer mb-8 py-4 rounded-xl transition-all duration-300 transform hover:scale-105 ${
            isFastMode
              ? 'bg-red-600 text-white shadow-lg animate-pulse'
              : 'bg-red-500 text-white hover:bg-red-600 shadow-md'
          }`}
        >
          {formatTime(currentTime)}
        </div>

        {/* Input Section */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-gray-100">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Enter reminder..."
            className="w-full px-4 py-3 mb-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent"
          />
          <div className="flex items-center gap-3">
            <input
              type="time"
              value={selectedTime}
              onChange={(e) => setSelectedTime(e.target.value)}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-400"
            />
            <button
              onClick={handleAddReminder}
              disabled={!inputText.trim()}
              className={`p-3 rounded-full font-bold text-white transition-all transform hover:scale-105 active:scale-95 ${
                inputText.trim()
                  ? 'bg-blue-500 hover:bg-blue-600'
                  : 'bg-gray-400 cursor-not-allowed'
              }`}
              aria-label="Add reminder"
            >
              +
            </button>
          </div>
        </div>

        {/* Reminders List */}
        <div className="space-y-4">
          {reminders.length === 0 ? (
            <p className="text-center text-gray-500 italic">No reminders yet</p>
          ) : (
            reminders.map((reminder) => {
              const isOverdue =
                reminder.time !== null && currentTime >= reminder.time;

              return (
                <div
                  key={reminder.id}
                  className={`p-4 bg-white rounded-xl shadow-sm border-l-4 transition-all duration-300 flex justify-between items-start ${
                    isOverdue
                      ? 'border-red-500 opacity-90'
                      : reminder.time
                      ? 'border-green-500'
                      : 'border-gray-300'
                  }`}
                >
                  <div>
                    <span
                      className={
                        isOverdue
                          ? 'line-through text-gray-500'
                          : 'text-gray-800'
                      }
                    >
                      {reminder.text}
                    </span>
                    {!reminder.time && (
                      <span className="text-xs text-orange-500 ml-2">(time not set)</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {reminder.time && (
                      <span
                        className={`text-sm font-mono px-2 py-1 rounded ${
                          isOverdue
                            ? 'bg-red-100 text-red-700'
                            : 'bg-green-100 text-green-700'
                        }`}
                      >
                        {formatTime(reminder.time)}
                      </span>
                    )}
                    <button
                      onClick={() => deleteReminder(reminder.id)}
                      className="text-red-500 hover:text-red-700 text-lg"
                      aria-label="Delete"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <footer className="mt-12 text-center text-gray-500 text-sm">
          Click the red clock to toggle fast mode (1 min = 1 sec)
        </footer>
      </div>
    </div>
  );
};

export default App;