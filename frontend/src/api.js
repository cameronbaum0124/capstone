/*
 * A wrapper function for fetch() that gets the user's access token from local storage and, if the token is not there or the user is not authorized,
 * it redirects to a login page   
 */

export async function apiFetch(url, options = {}) {
    const token = localStorage.getItem("token");
    const response = await fetch(url, {
        ...options,
        headers: {
            ...(options.headers || {}),
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
    });
    if (response.status === 401) {
        localStorage.removeItem("token");
        if (window.location.pathname !== "/login") {
            window.location.href = "/login";
        }
    }
    return response;
}