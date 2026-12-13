import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import admin from "./admin-plugin.js";

export default defineConfig({ base: "./", plugins: [react(), admin()] });
