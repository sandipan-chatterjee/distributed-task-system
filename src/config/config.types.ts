import { Algorithm } from "jsonwebtoken";

export interface IDB {
  url: string;
}

export interface IApp {
  name: string;
  version: string;
  apiPrefix: string;
}

export interface IServer {
  protocal: string;
  host: string;
  port: number;
}

export interface IBcrypt {
  saltRounds: number;
}

export interface IConfig {
  db: IDB;
  server: IServer;
  app: IApp;
  bcrypt: IBcrypt;
  jwt: IJwt;
}

export interface IJwt {
  secret: string;
  expiresIn: string;
  algorithm: Algorithm;
}
