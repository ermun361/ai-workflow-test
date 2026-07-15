import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SettingsForm from "./SettingsForm";
import "@testing-library/jest-dom";

describe("SettingsForm", () => {
  it("shows a validation error for an invalid email", async () => {
    const user = userEvent.setup();
    render(<SettingsForm />);
    const emailInput = screen.getByLabelText(/email/i);
    await user.type(emailInput, "not-an-email");
    await user.tab();
    const error = await screen.findByRole("alert");
    expect(error).toHaveTextContent(/valid email/i);
  });

  it("updates the bio character counter", async () => {
    const user = userEvent.setup();
    render(<SettingsForm />);
    const bioInput = screen.getByLabelText(/bio/i);
    const counter = screen.getByTestId("bio-counter");
    await user.type(bioInput, "Hello");
    expect(counter).toHaveTextContent("5/160");
  });
});