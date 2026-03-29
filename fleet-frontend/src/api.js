import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000',
});

// ดักจับขาก่อนส่ง (Request): ใส่ Token เข้าไปใน Header ทุกครั้ง
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// ดักจับขาตอบกลับ (Response): ถ้าเจอ 401 ให้ลอง Refresh Token 
api.interceptors.response.use(
    (response) => response, 
    async (error) => {
        const originalRequest = error.config;

        // ถ้าเจอ Error 401 และยังไม่ได้ลอง retry
        if (error.response.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;
            const refreshToken = localStorage.getItem('refresh_token');

            try {
                // ยิงไปที่ Endpoint ที่เราเพิ่งสร้างใน BE 
                const res = await axios.post('http://localhost:5000/auth/refresh', { refresh_token: refreshToken });
                const { access_token } = res.data;

                // เก็บ Access Token ใหม่ลงเครื่อง
                localStorage.setItem('token', access_token);

                // ยิง API เดิมซ้ำอีกครั้งด้วย Token ใหม่ 
                originalRequest.headers.Authorization = `Bearer ${access_token}`;
                return api(originalRequest);
            } catch (refreshError) {
                // ถ้า Refresh ไม่ผ่าน (Refresh Token หมดอายุ) ให้ Force Logout [cite: 88, 92]
                localStorage.clear();
                window.location.href = '/login?message=session_expired';
                return Promise.reject(refreshError);
            }
        }
        return Promise.reject(error);
    }
);

export default api;