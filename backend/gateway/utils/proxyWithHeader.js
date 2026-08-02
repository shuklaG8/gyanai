import proxy from "express-http-proxy";

export const proxyWithHeader = (serviceUrl) => {
    return proxy(serviceUrl, {
        parseReqBody: false,
        proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
            if (srcReq.user) {
                // Add custom headers to the proxied request
                proxyReqOpts.headers['x-user-id'] = srcReq.user.userId;

                proxyReqOpts.headers['x-user-email'] = srcReq.user.email;
                proxyReqOpts.headers['x-user-avatar'] = srcReq.user.avatar;
            }

            if (srcReq.headers.cookie) {
                proxyReqOpts.headers.cookie = srcReq.headers.cookie;
            }

            return proxyReqOpts;
        }
    })
}