export interface AuthResponse {
    token: string;
    user: {
      email: string;
      username: string;
    };
  }
  
  export interface ApiError {
    error: string;
  }