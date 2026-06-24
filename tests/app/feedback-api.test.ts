import { NextRequest } from "next/server";

const sendFeedbackEmailMock = vi.hoisted(() => vi.fn());

vi.mock("@/modules/feedback/send-feedback-email", () => ({
  sendFeedbackEmail: sendFeedbackEmailMock,
}));

describe("/api/feedback", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("registers the feedback route as public", async () => {
    const { apiAuthPolicy } = await import("@/modules/auth/api-policy");

    expect(apiAuthPolicy["/api/feedback"]).toBe("public");
  });

  it("validates and sends feedback emails", async () => {
    sendFeedbackEmailMock.mockResolvedValue({ ok: true });
    const { POST } = await import("@/app/api/feedback/route");

    const response = await POST(
      new NextRequest("http://localhost/api/feedback", {
        method: "POST",
        body: JSON.stringify({
          type: "suggestion",
          email: "builder@example.com",
          description: "Please add export support.",
          attachments: [
            {
              name: "screen.png",
              type: "image/png",
              dataUrl: "data:image/png;base64,c2NyZWVuc2hvdA==",
            },
          ],
        }),
      }),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      code: 0,
      data: { message: "Feedback sent." },
    });
    expect(sendFeedbackEmailMock).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "suggestion",
        email: "builder@example.com",
        attachments: [
          {
            name: "screen.png",
            type: "image/png",
            dataUrl: "data:image/png;base64,c2NyZWVuc2hvdA==",
          },
        ],
      }),
    );
  });

  it("rejects non-image attachments", async () => {
    const { POST } = await import("@/app/api/feedback/route");

    const response = await POST(
      new NextRequest("http://localhost/api/feedback", {
        method: "POST",
        body: JSON.stringify({
          type: "issue",
          email: "builder@example.com",
          description: "The upload button is not responding.",
          attachments: [
            {
              name: "notes.pdf",
              type: "application/pdf",
              dataUrl: "data:application/pdf;base64,cGRm",
            },
          ],
        }),
      }),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      code: 1000,
      data: null,
    });
    expect(sendFeedbackEmailMock).not.toHaveBeenCalled();
  });
});
