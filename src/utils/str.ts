import { config } from "../config";

export const baseApiUrl = `${config.server.protocal}://${config.server.host}:${config.server.port}${config.app.apiPrefix}`;
export const baseUrl = `${config.server.protocal}://${config.server.host}:${config.server.port}`;
