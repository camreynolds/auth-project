import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import express from "express";
import {
  handleValidationErrors,
  signupValidation,
  loginValidation,
  verifyEmailValidation,
  forgotPasswordValidation,
  resendVerificationValidation,
  resetPasswordValidation,
} from "../backend/middleware/validations.js";

let server;
let baseUrl;

before(async () => {
  const app = express();
  app.use(express.json());

  const controller = (req, res) => res.status(200).json({
    success: true,
    body: req.body,
    params: req.params,
  });

  app.post("/signup", signupValidation, handleValidationErrors, controller);
  app.post("/login", loginValidation, handleValidationErrors, controller);
  app.post("/verify-email", verifyEmailValidation, handleValidationErrors, controller);
  app.post("/forgot-password", forgotPasswordValidation, handleValidationErrors, controller);
  app.post("/resend-verification", resendVerificationValidation, handleValidationErrors, controller);
  app.post("/reset-password/:token", resetPasswordValidation, handleValidationErrors, controller);

  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", resolve);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

const post = (path, body) => fetch(`${baseUrl}${path}`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify(body),
});

test("signup accepts and normalizes valid input", async () => {
  const response = await post("/signup", {
    name: "  Alice  ",
    email: "  ALICE@Example.COM  ",
    password: "  secret1  ",
  });
  const data = await response.json();

  assert.equal(response.status, 200);
  assert.equal(data.body.name, "Alice");
  assert.equal(data.body.email, "alice@example.com");
  assert.equal(data.body.password, "secret1");
});

test("signup rejects whitespace, oversized names, and weak passwords", async () => {
  for (const body of [
    { name: "   ", email: "alice@example.com", password: "secret1" },
    { name: "a".repeat(101), email: "alice@example.com", password: "secret1" },
    { name: "Alice", email: "alice@example.com", password: "  " },
  ]) {
    const response = await post("/signup", body);
    const data = await response.json();
    assert.equal(response.status, 400);
    assert.equal(data.success, false);
    assert.equal(data.message, "Validation failed.");
    assert.ok(data.errors.length > 0);
  }
});

test("login validates email and password", async () => {
  let response = await post("/login", { email: " INVALID ", password: " " });
  assert.equal(response.status, 400);

  response = await post("/login", { email: "  USER@Example.COM ", password: "secret" });
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(data.body.email, "user@example.com");
});

test("verification requires a normalized email and exactly six digits", async () => {
  let response = await post("/verify-email", { email: "bad", code: "12345" });
  assert.equal(response.status, 400);

  response = await post("/verify-email", { email: "  TEST@Example.com ", code: " 123456 " });
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(data.body.email, "test@example.com");
  assert.equal(data.body.code, "123456");
});

test("forgot-password and resend-verification accept normalized emails", async () => {
  for (const path of ["/forgot-password", "/resend-verification"]) {
    let response = await post(path, { email: "invalid" });
    assert.equal(response.status, 400);

    response = await post(path, { email: "  USER@Example.COM " });
    assert.equal(response.status, 200);
  }
});

test("reset-password validates the token and password", async () => {
  let response = await post("/reset-password/not-a-token", { password: "secret1" });
  assert.equal(response.status, 400);

  response = await post(`/reset-password/${"a".repeat(40)}`, { password: "   " });
  assert.equal(response.status, 400);

  response = await post(`/reset-password/${"a".repeat(40)}`, { password: "secret1" });
  assert.equal(response.status, 200);
});
