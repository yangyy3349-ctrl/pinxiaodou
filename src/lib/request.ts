export interface FetchOptions extends RequestInit {
  headers?: Record<string, string>;
  retries?: number;
  retryDelay?: number;
}

interface ApiErrorPayload {
  error?: {
    code?: string;
    message?: string;
    http_status?: number;
    details?: unknown;
  };
}

const normalizeBaseUrl = (url?: string | null): string => {
  if (!url) return "";

  return url.replace(/\/+$/, "");
};

const resolveFallbackBaseUrl = (): string => {
  if (typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin;
  }

  return "";
};

// 获取 API 基础 URL
const getApiBaseUrl = (): string => {
  const envBaseUrl = normalizeBaseUrl(process.env.NEXT_PUBLIC_API_BASE_URL);

  if (envBaseUrl) {
    return envBaseUrl;
  }

  return normalizeBaseUrl(resolveFallbackBaseUrl());
};

// 格式化完整的 API URL
export const formatApiUrl = (path: string): string => {
  const baseUrl = getApiBaseUrl();
  const cleanPath = path.replace(/^\/+/, ""); // 移除开头斜杠

  return cleanPath ? `${baseUrl}/${cleanPath}` : baseUrl;
};

export const requestInterceptor = async (
  url: string,
  options: FetchOptions,
): Promise<{ url: string; options: FetchOptions }> => {
  const requestOptions: FetchOptions = { ...options };
  // 格式化 URL
  const formattedUrl = url.startsWith("http") ? url : formatApiUrl(url);

  // 根据请求体自动补充 JSON Content-Type
  const headers = { ...(requestOptions.headers || {}) };
  const hasContentType = Object.keys(headers).some(
    (key) => key.toLowerCase() === "content-type",
  );
  const shouldAppendJsonType =
    !!requestOptions.body &&
    !(requestOptions.body instanceof FormData) &&
    !hasContentType;

  if (shouldAppendJsonType) {
    headers["Content-Type"] = "application/json";
  }

  requestOptions.headers = headers;

  return { url: formattedUrl, options: requestOptions };
};

export const responseInterceptor = async <T>(
  url: string,
  response: Response,
): Promise<T> => {
  // 检查是否因认证失败被拒绝（401/403）
  if (response.status === 401 || response.status === 403) {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem("token");
      window.localStorage.removeItem("token_type");
      window.localStorage.removeItem("token_expires_at");
      const currentPath = window.location.pathname + window.location.search;
      if (!currentPath.startsWith("/login")) {
        window.location.href = `/login?next=${encodeURIComponent(currentPath)}`;
      } else {
        window.location.reload();
      }
    }

    throw new Error("Authentication failed, please login again");
  }

  if (!response.ok) {
    const rawText = await response.text();

    if (rawText) {
      try {
        const parsed = JSON.parse(rawText) as ApiErrorPayload;
        const code = parsed?.error?.code;
        const message = parsed?.error?.message;
        if (code || message) {
          const errorMessage = [code, message].filter(Boolean).join(": ");
          throw new Error(errorMessage || `Error ${response.status}`);
        }
      } catch {
        // Ignore JSON parse error and fallback to raw text.
      }
    }

    throw new Error(
      `Error ${response.status}: ${rawText || response.statusText}`,
    );
  }

  // 204/205 返回无内容时直接返回 undefined
  if (response.status === 204 || response.status === 205) {
    return undefined as T;
  }

  const contentLength = response.headers.get("content-length");
  if (contentLength === "0") {
    return undefined as T;
  }

  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    return response.json();
  }

  if (contentType.includes("text/")) {
    return (await response.text()) as unknown as T;
  }

  return (await response.blob()) as unknown as T;
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const request = async <T>(
  url: string,
  options: FetchOptions = {},
): Promise<T> => {
  const { retries = 1, retryDelay = 300, ...restOptions } = options;

  const { url: formattedUrl, options: processedOptions } =
    await requestInterceptor(url, restOptions as FetchOptions);

  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const response = await fetch(formattedUrl, processedOptions);

      return responseInterceptor<T>(formattedUrl, response);
    } catch (error) {
      if (attempt < retries - 1) {
        await sleep(retryDelay);
      } else {
        throw error;
      }
    }
  }

  throw new Error("Max retries reached");
};

export const get = async <T>(
  url: string,
  options?: FetchOptions,
): Promise<T> => {
  return request<T>(url, { method: "GET", ...options });
};

export const post = async <T, U = object | FormData>(
  url: string,
  body: U,
  options?: FetchOptions,
): Promise<T> => {
  const fetchOptions: FetchOptions = {
    method: "POST",
    ...options,
  };

  if (body instanceof FormData) {
    fetchOptions.body = body;
  } else {
    fetchOptions.headers = {
      "Content-Type": "application/json",
      ...options?.headers,
    };
    fetchOptions.body = JSON.stringify(body);
  }

  return request<T>(url, fetchOptions);
};

export const put = async <T, U = object>(
  url: string,
  body: U,
  options?: FetchOptions,
): Promise<T> => {
  const fetchOptions: FetchOptions = {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    body: JSON.stringify(body),
    ...options,
  };

  return request<T>(url, fetchOptions);
};

export const patch = async <T, U = object>(
  url: string,
  body: U,
  options?: FetchOptions,
): Promise<T> => {
  const fetchOptions: FetchOptions = {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    body: JSON.stringify(body),
    ...options,
  };

  return request<T>(url, fetchOptions);
};

export const remove = async <T>(
  url: string,
  options?: FetchOptions,
): Promise<T> => {
  const fetchOptions: FetchOptions = {
    method: "DELETE",
    ...options,
  };

  return request<T>(url, fetchOptions);
};

export default request;
