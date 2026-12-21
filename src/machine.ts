import { once } from "node:events";
import { dataDirectory } from "./paths.ts";
import { machineApp } from "./machine-app.ts";
import { Projects } from "./projects.ts";

const projects = new Projects(dataDirectory());

const port = Number(
  process.env.CODEWORTHY_PORT ?? process.env.CRAP_PORT ?? 47731,
);

const server = machineApp(projects).listen(port, "127.0.0.1");

await once(server, "listening");

console.log("Local Codeworthy dashboard: http://127.0.0.1:" + port + "/");
