// Service de notifications push
class PushService {
    constructor() {
        // تصحيح: REACT_APP وليس MEACT_APP
        this.VAPID_PUBLIC_KEY = process.env.REACT_APP_VAPID_PUBLIC_KEY;
        
        // تصحيح: PushManager وليس pushwrapper
        this.isSupported = 'serviceWorker' in navigator && 'PushManager' in window;
        
        this.subscription = null;
        this.registration = null;
        
        // تسجيل للتصحيح
        console.log('PushService initialized:', {
            hasVapidKey: !!this.VAPID_PUBLIC_KEY,
            isSupported: this.isSupported,
            vapidKey: this.VAPID_PUBLIC_KEY ? this.VAPID_PUBLIC_KEY.substring(0, 20) + '...' : 'Not set'
        });
    }

    // Enregistrer le service worker
    async registerServiceWorker() {
        if (!this.isSupported) {
            console.warn('Push notifications not supported in this browser');
            return null;
        }

        try {
            console.log('Attempting to register service worker...');
            const registration = await navigator.serviceWorker.register('/service-worker.js', {
                scope: '/'
            });
            
            console.log('✅ Service Worker registered successfully');
            this.registration = registration;
            return registration;
            
        } catch (error) {
            // تصحيح: كتلة catch مكتملة
            console.error('❌ Service Worker registration failed:', error);
            
            // رسالة مساعدة للتصحيح
            if (error.name === 'TypeError') {
                console.warn('⚠️ Check if service-worker.js exists in public folder');
            }
            
            return null;
        }
    }

    // Demander la permission et s'abonner
    async subscribeToPush() {
        console.log('Starting push subscription process...');
        
        if (!this.registration) {
            console.log('No registration found, registering service worker...');
            const reg = await this.registerServiceWorker();
            if (!reg) {
                console.error('Cannot subscribe: Service Worker registration failed');
                return null;
            }
        }

        // Vérifier si une clé VAPID est configurée
        if (!this.VAPID_PUBLIC_KEY) {
            console.error('❌ VAPID_PUBLIC_KEY is not configured in .env file');
            console.warn('Please set REACT_APP_VAPID_PUBLIC_KEY in your .env file');
            return null;
        }

        try {
            console.log('Converting VAPID key...');
            const convertedVapidKey = this.urlBase64ToUint8Array(this.VAPID_PUBLIC_KEY);
            
            console.log('Requesting push subscription...');
            const subscription = await this.registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: convertedVapidKey
            });
            
            this.subscription = subscription;
            console.log('✅ Push subscription successful');
            console.log('Subscription endpoint:', subscription.endpoint.substring(0, 50) + '...');
            
            return subscription;
            
        } catch (error) {
            console.error('❌ Failed to subscribe to push:', error);
            
            if (error.name === 'NotAllowedError') {
                console.warn('⚠️ User denied notification permission');
            } else if (error.name === 'InvalidStateError') {
                console.warn('⚠️ Already subscribed to push notifications');
            }
            
            return null;
        }
    }

    // Vérifier l'abonnement actuel
    async checkSubscription() {
        if (!this.registration) {
            await this.registerServiceWorker();
        }
        
        const subscription = await this.registration.pushManager.getSubscription();
        this.subscription = subscription;
        
        const isSubscribed = subscription !== null;
        console.log('User subscription status:', isSubscribed ? 'Subscribed' : 'Not subscribed');
        
        return isSubscribed;
    }

    // Se désabonner
    async unsubscribeFromPush() {
        if (this.subscription) {
            try {
                const success = await this.subscription.unsubscribe();
                if (success) {
                    this.subscription = null;
                    console.log('✅ Successfully unsubscribed from push notifications');
                    return true;
                }
            } catch (error) {
                console.error('Error unsubscribing:', error);
            }
        }
        return false;
    }

    // Envoyer l'abonnement au serveur backend
    async sendSubscriptionToServer(subscription, userId = null) {
        try {
            console.log('Sending subscription to server...');
            
            const payload = {
                subscription: subscription,
                userId: userId
            };
            
            // تصحيح: استخدم عنوان API من .env
            const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
            const response = await fetch(`${apiUrl}/api/push/subscribe`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload)
            });
            
            if (response.ok) {
                console.log('✅ Subscription sent to server successfully');
                return true;
            } else {
                console.error('❌ Server responded with error:', response.status);
                return false;
            }
            
        } catch (error) {
            console.error('❌ Error sending subscription to server:', error);
            return false;
        }
    }

    // Helper: Convertir la clé VAPID
    urlBase64ToUint8Array(base64String) {
        try {
            const padding = '='.repeat((4 - base64String.length % 4) % 4);
            const base64 = (base64String + padding)
                .replace(/\-/g, '+')
                .replace(/_/g, '/');
            
            const rawData = window.atob(base64);
            const outputArray = new Uint8Array(rawData.length);
            
            for (let i = 0; i < rawData.length; ++i) {
                outputArray[i] = rawData.charCodeAt(i);
            }
            
            return outputArray;
        } catch (error) {
            console.error('Error converting VAPID key:', error);
            throw new Error('Invalid VAPID public key format');
        }
    }

    // Demander la permission des notifications
    async requestNotificationPermission() {
        if (!('Notification' in window)) {
            console.warn('This browser does not support notifications');
            return 'unsupported';
        }
        
        if (Notification.permission === 'granted') {
            console.log('Notification permission already granted');
            return 'granted';
        }
        
        if (Notification.permission === 'denied') {
            console.warn('Notification permission was denied previously');
            return 'denied';
        }
        
        try {
            const permission = await Notification.requestPermission();
            console.log('Notification permission:', permission);
            return permission;
        } catch (error) {
            console.error('Error requesting notification permission:', error);
            return 'error';
        }
    }

    // Initialisation complète
    async initialize() {
        console.log('=== Initializing Push Service ===');
        
        // 1. Vérifier le support
        if (!this.isSupported) {
            console.warn('❌ Push notifications not supported in this browser');
            return {
                success: false,
                message: 'Push notifications not supported'
            };
        }
        
        // 2. Vérifier la clé VAPID
        if (!this.VAPID_PUBLIC_KEY) {
            console.error('❌ VAPID public key is not configured');
            return {
                success: false,
                message: 'VAPID key not configured'
            };
        }
        
        // 3. Demander la permission
        const permission = await this.requestNotificationPermission();
        if (permission !== 'granted') {
            return {
                success: false,
                message: 'Notification permission denied',
                permission: permission
            };
        }
        
        // 4. Enregistrer le Service Worker
        const registration = await this.registerServiceWorker();
        if (!registration) {
            return {
                success: false,
                message: 'Service Worker registration failed'
            };
        }
        
        // 5. Vérifier l'abonnement existant
        const isSubscribed = await this.checkSubscription();
        
        return {
            success: true,
            subscribed: isSubscribed,
            permission: permission,
            registration: registration
        };
    }
}

// Exportation
export default PushService;

// Pour le débogage global
if (typeof window !== 'undefined') {
    window.PushService = PushService;
}