import { environment } from '../config/environment';
import type { LoginRequest, LoginResponse } from '../types/auth';
import { jwtDecode } from 'jwt-decode';
import { apiService } from '../utils/apiService';

export class AuthService {
    private static ACCESS_TOKEN_KEY = 'access_token';
    private static REFRESH_TOKEN_KEY = 'refresh_token';
    private static USER_KEY = 'user_data';
    private static LAST_LOGIN_KEY = 'last_login';
    private static CAN_VIEW_ALL_KEY = 'can_view_all';
    private static CAN_CREATE_KEY = 'can_create';
    private static IS_ADMIN_KEY = 'is_admin';
    private static LAST_ACTIVITY_KEY = 'last_activity';
    private static IS_UPLOAD_ASSET_IMAGE = 'can_upload_asset_images';
    private static SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes in milliseconds

    // Use environment-safe timer types
    private static activityTimer: ReturnType<typeof setTimeout> | null = null;
    private static sessionCheckInterval: ReturnType<typeof setInterval> | null = null;

    private static REDIRECT_URL_KEY = 'redirect_url';

    public static getDefaultDashboardRoute(data: LoginResponse): string {
        const roles = data.roles ?? [];
        if (roles.includes('super_admin') || roles.includes('admin') || roles.includes('administrator')) {
            return '/';
        }
        if (roles.includes('cashier')) {
            return '/billing';
        }
        if (roles.includes('labour') || roles.includes('worker') || roles.includes('store_keeper')) {
            return '/inventory';
        }
        return '/';
    }

    private static readonly DEMO_USERS: Record<string, { full_name: string; role: string; is_admin: boolean }> = {
        admin: { full_name: 'R. K. Sharma', role: 'Administrator', is_admin: true },
        manager: { full_name: 'S. Patil', role: 'Manager', is_admin: false },
        accountant: { full_name: 'G. Kulkarni', role: 'Accountant', is_admin: false },
        cashier: { full_name: 'V. Murugan', role: 'Cashier', is_admin: false },
        storekeeper: { full_name: 'Anand Kumar', role: 'Store Keeper', is_admin: false },
        labour: { full_name: 'Ramesh Naik', role: 'Labour', is_admin: false },
        worker: { full_name: 'Suresh Gowda', role: 'Worker', is_admin: false },
    };

    private static tryOfflineLogin(credentials: LoginRequest): LoginResponse | null {
        const username = credentials.username.trim().toLowerCase();
        const demoUser = this.DEMO_USERS[username];
        if (!demoUser || credentials.password !== 'admin123') {
            return null;
        }

        const demoResponse: LoginResponse = {
            success: true,
            access: `demo-token-${username}-${Date.now()}`,
            refresh: '',
            username,
            full_name: demoUser.full_name,
            role: demoUser.role,
            roles: [demoUser.role],
            user_type: demoUser.is_admin ? 'admin' : 'staff',
            is_admin: demoUser.is_admin,
            can_view_all: demoUser.is_admin || demoUser.role === 'Manager' || demoUser.role === 'Accountant',
            can_create: demoUser.is_admin || demoUser.role !== 'Labour',
        };

        this.setSession(demoResponse);
        return demoResponse;
    }

    static async login(credentials: LoginRequest): Promise<LoginResponse> {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2500);

        try {
            const response = await fetch(`${environment.apiUrl}/login/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(credentials),
                signal: controller.signal,
            });
            clearTimeout(timeoutId);

            // Read body first, then branch on response.ok
            const data: LoginResponse = await response.json().catch(() => null as unknown as LoginResponse);

            if (!response.ok) {
                const backendMessage = data?.message;
                throw new Error(backendMessage || 'Invalid credentials');
            }

            if (!data || !data.success || !data.access) {
                throw new Error(data?.message || 'Invalid response from server');
            }

            const redirectUrl = localStorage.getItem(this.REDIRECT_URL_KEY);
            const previousUser = localStorage.getItem(this.USER_KEY);

            this.setSession(data);

            if (redirectUrl && previousUser) {
                try {
                    const prevUserData = JSON.parse(previousUser);
                    if (prevUserData.username === data.username) {
                        localStorage.removeItem(this.REDIRECT_URL_KEY);
                        window.location.replace(redirectUrl);
                        return data;
                    }
                } catch {
                    // Ignore parse error
                }
            }

            return data;

        } catch (error) {
            clearTimeout(timeoutId);
            // If the backend is unreachable (e.g. GitHub Pages without local backend running),
            // allow instant login with built-in demo credentials.
            const isNetworkError = error instanceof TypeError || (error instanceof DOMException && error.name === 'AbortError');
            if (isNetworkError) {
                const offlineResult = this.tryOfflineLogin(credentials);
                if (offlineResult) {
                    return offlineResult;
                }
            }
            console.error('Login failed:', error);
            throw error;
        }
    }

    public static setSession(authResult: LoginResponse): void {
        const now = Date.now();
        localStorage.setItem(this.ACCESS_TOKEN_KEY, authResult.access);
        localStorage.setItem(this.REFRESH_TOKEN_KEY, authResult.refresh || '');
        localStorage.setItem(this.CAN_VIEW_ALL_KEY, authResult.can_view_all ? 'true' : 'false');
        localStorage.setItem(this.CAN_CREATE_KEY, authResult.can_create ? 'true' : 'false');
        localStorage.setItem(this.IS_ADMIN_KEY, authResult.is_admin ? 'true' : 'false');
        
        const primaryRole = (authResult.roles && authResult.roles[0]) || authResult.role || (authResult.is_admin ? 'Administrator' : 'Staff');
        
        const userObj = {
            username: authResult.username,
            name: authResult.full_name || authResult.username,
            full_name: authResult.full_name || authResult.username,
            role: primaryRole,
            roles: authResult.roles || [primaryRole],
            user_type: authResult.user_type || (authResult.is_admin ? 'admin' : 'staff'),
            is_admin: authResult.is_admin ?? false,
        };

        localStorage.setItem(this.USER_KEY, JSON.stringify(userObj));
        // Backwards compatibility with fertilizer app legacy keys
        localStorage.setItem('fertilizer_jwt_token', authResult.access);
        localStorage.setItem('fertilizer_auth_session', JSON.stringify(userObj));

        if (authResult.last_login) {
            localStorage.setItem(this.LAST_LOGIN_KEY, authResult.last_login);
        }
        localStorage.setItem(this.LAST_ACTIVITY_KEY, now.toString());
        localStorage.setItem('must_reset_password', authResult.must_reset_password ? 'true' : 'false');
        localStorage.setItem('add_security', authResult.add_security ? 'true' : 'false');
        localStorage.setItem(this.IS_UPLOAD_ASSET_IMAGE, authResult.can_upload_asset_images ? 'true' : 'false');

        this.startSessionMonitoring();
        this.updateLastActivity();
    }

    static getAccessToken(): string | null {
        return localStorage.getItem(this.ACCESS_TOKEN_KEY) || localStorage.getItem('fertilizer_jwt_token');
    }

    static getRefreshToken(): string | null {
        return localStorage.getItem(this.REFRESH_TOKEN_KEY);
    }

    static getUserData(): Record<string, unknown> | null {
        const userData = localStorage.getItem(this.USER_KEY) || localStorage.getItem('fertilizer_auth_session');
        return userData ? JSON.parse(userData) : null;
    }

    static async resetPassword(
        oldPassword: string,
        newPassword: string,
    ): Promise<void> {
        await apiService.post('/password-reset/', {
            old_password: oldPassword,
            new_password: newPassword,
            password: newPassword,
        });
        localStorage.removeItem('must_reset_password');
    }

    static logout(): void {
        localStorage.removeItem(this.REDIRECT_URL_KEY);

        const currentPath = window.location.pathname + window.location.search;
        const isTimeout = this.isSessionExpired();

        if (isTimeout && !currentPath.includes('/login') && !currentPath.includes('/auth')) {
            localStorage.setItem(this.REDIRECT_URL_KEY, currentPath);
        }

        if (this.activityTimer) {
            clearTimeout(this.activityTimer);
            this.activityTimer = null;
        }
        if (this.sessionCheckInterval) {
            clearInterval(this.sessionCheckInterval);
            this.sessionCheckInterval = null;
        }

        localStorage.removeItem(this.ACCESS_TOKEN_KEY);
        localStorage.removeItem(this.REFRESH_TOKEN_KEY);
        localStorage.removeItem(this.USER_KEY);
        localStorage.removeItem(this.LAST_LOGIN_KEY);
        localStorage.removeItem(this.CAN_VIEW_ALL_KEY);
        localStorage.removeItem(this.CAN_CREATE_KEY);
        localStorage.removeItem(this.IS_ADMIN_KEY);
        localStorage.removeItem(this.LAST_ACTIVITY_KEY);
        localStorage.removeItem('must_reset_password');
        localStorage.removeItem('add_security');
        localStorage.removeItem(this.IS_UPLOAD_ASSET_IMAGE);
        localStorage.removeItem('fertilizer_jwt_token');
        localStorage.removeItem('fertilizer_auth_session');

        this.removeActivityListeners();
        window.location.href = `${import.meta.env.BASE_URL}login`;
    }

    static isAuthenticated(): boolean {
        const token = this.getAccessToken();
        if (!token) {
            const currentPath = window.location.pathname + window.location.search;
            if (!currentPath.includes('/login') && !currentPath.includes('/auth')) {
                localStorage.setItem(this.REDIRECT_URL_KEY, currentPath);
            }
            return false;
        }

        if (this.isSessionExpired()) {
            this.logout();
            return false;
        }

        try {
            const decoded = jwtDecode<{ exp?: number }>(token);
            const now = Date.now().valueOf() / 1000;
            if (decoded && decoded.exp && decoded.exp <= now) {
                this.logout();
                return false;
            }
        } catch {
            // If token cannot be decoded with standard jwt, check expiration time
            if (this.isSessionExpired()) {
                this.logout();
                return false;
            }
        }

        return true;
    }

    static canViewAll(): boolean {
        return localStorage.getItem(this.CAN_VIEW_ALL_KEY) === 'true';
    }

    static canCreate(): boolean {
        return localStorage.getItem(this.CAN_CREATE_KEY) === 'true';
    }

    static isAdmin(): boolean {
        return localStorage.getItem(this.IS_ADMIN_KEY) === 'true';
    }

    static addSecurity(): boolean {
        return localStorage.getItem('add_security') === 'true';
    }

    static updateLastActivity(): void {
        if (this.isAuthenticated()) {
            localStorage.setItem(this.LAST_ACTIVITY_KEY, Date.now().toString());
        }
    }

    static isSessionExpired(): boolean {
        const lastActivity = localStorage.getItem(this.LAST_ACTIVITY_KEY);
        if (!lastActivity) return false;

        const now = Date.now();
        const lastActivityTime = parseInt(lastActivity, 10);
        return (now - lastActivityTime) > this.SESSION_TIMEOUT;
    }

    static startSessionMonitoring(): void {
        if (this.activityTimer) clearTimeout(this.activityTimer);
        if (this.sessionCheckInterval) clearInterval(this.sessionCheckInterval);

        this.addActivityListeners();

        this.sessionCheckInterval = setInterval(() => {
            if (this.isSessionExpired()) {
                console.log('Session expired due to inactivity');
                this.logout();
            }
        }, 60000);
    }

    static addActivityListeners(): void {
        const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
        const activityHandler = () => this.updateLastActivity();

        events.forEach(event => document.addEventListener(event, activityHandler, true));

        (window as Window & { __authActivityHandler?: () => void }).__authActivityHandler = activityHandler;
        (window as Window & { __authActivityEvents?: string[] }).__authActivityEvents = events;
    }

    static removeActivityListeners(): void {
        const handler = (window as Window & { __authActivityHandler?: () => void }).__authActivityHandler;
        const events = (window as Window & { __authActivityEvents?: string[] }).__authActivityEvents;

        if (handler && events) {
            events.forEach((event: string) =>
                document.removeEventListener(event, handler, true)
            );
        }

        delete (window as Window & { __authActivityHandler?: () => void }).__authActivityHandler;
        delete (window as Window & { __authActivityEvents?: string[] }).__authActivityEvents;
    }

    static initializeSession(): void {
        if (this.isAuthenticated()) this.startSessionMonitoring();
    }

    static getRemainingSessionTime(): number {
        const lastActivity = localStorage.getItem(this.LAST_ACTIVITY_KEY);
        if (!lastActivity) return 0;

        const now = Date.now();
        const lastActivityTime = parseInt(lastActivity, 10);
        const elapsed = now - lastActivityTime;
        const remaining = this.SESSION_TIMEOUT - elapsed;

        return Math.max(0, remaining);
    }
}
