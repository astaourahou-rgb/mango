// src/App.js
import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import PushService from './services/pushservice';
import Login from './pages/login';
import Register from './pages/register';
import Profile from './pages/profile';
import Lessons from './pages/lessons';

function App() {
    useEffect(() => {
        // Initialize push service on app load
        const initPushService = async () => {
            if ('serviceWorker' in navigator && 'PushManager' in window) {
                const pushService = new PushService();
                const result = await pushService.initialize();
                
                if (result.success) {
                    console.log('Push service initialized:', result);
                    
                    // Check subscription periodically
                    setInterval(async () => {
                        const isSubscribed = await pushService.checkSubscription();
                        console.log('Subscription status check:', isSubscribed);
                    }, 300000); // Every 5 minutes
                }
            }
        };
        
        initPushService();
    }, []);

    return (
        <Router>
            <div className="App">
                <Routes>
                    <Route path="/" element={<Login />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/lessons" element={<Lessons />} />
                </Routes>
            </div>
        </Router>
    );
}

export default App;