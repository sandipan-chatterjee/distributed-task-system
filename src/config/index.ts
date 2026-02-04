import { IApp, IBcrypt, IConfig, IDB, IJwt, IServer } from "./config.types";

class Condig implements IConfig {
  app: IApp = {
    name: process.env.APP_NAME || "Distributed Task System",
    version: process.env.APP_VERSION || "1.0.0",
    apiPrefix: process.env.APP_API_PREFIX || "/api/v1",
  };

  server: IServer = {
    protocal: process.env.SERVER_PROTOCAL || "http",
    host: process.env.SERVER_HOST || "localhost",
    port: isNaN(Number(process.env.SERVER_PORT))
      ? 3000
      : Number(process.env.SERVER_PORT),
  };

  db: IDB = {
    url: process.env.DATABASE_URL || "",
  };

  jwt: IJwt = {
    secret: process.env.JWT_SECRET || "your-super-secret-key-change-in-production",
    expiresIn: process.env.JWT_EXPIRES_IN || "24h",
    algorithm: "HS256",
  };

  bcrypt: IBcrypt = {
    saltRounds: isNaN(Number(process.env.BCRYPT_SALT_ROUNDS))
      ? 10
      : Number(process.env.BCRYPT_SALT_ROUNDS),
  };
}

export const config = new Condig();
