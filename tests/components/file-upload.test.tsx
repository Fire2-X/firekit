import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload";

function createFile(name: string, type: string) {
  return new File(["content"], name, { type });
}

function ControlledFileUpload({
  mode,
  accept,
  initialValue = [],
}: {
  mode: "image" | "file";
  accept?: string;
  initialValue?: UploadedFile[];
}) {
  const [files, setFiles] = React.useState<UploadedFile[]>(initialValue);

  return (
    <FileUpload
      accept={accept}
      labels={{
        title: "Upload files",
        imageOnly: "Only image files are supported.",
        maxFiles: "You can upload up to 5 files.",
        remove: "Remove file",
        preview: "Preview image",
      }}
      maxFiles={5}
      mode={mode}
      value={files}
      onChange={setFiles}
    />
  );
}

describe("FileUpload", () => {
  it("renders image uploads as a thumbnail list with preview support", async () => {
    render(<ControlledFileUpload mode="image" accept="image/*" />);

    fireEvent.change(screen.getByLabelText("Upload files"), {
      target: {
        files: [createFile("screen.png", "image/png")],
      },
    });

    expect(await screen.findByText("screen.png")).toBeInTheDocument();
    const previewButton = screen.getByRole("button", { name: "Preview image" });
    fireEvent.click(previewButton);

    expect(await screen.findByRole("dialog", { name: "screen.png" })).toBeInTheDocument();
    expect(screen.getByAltText("screen.png")).toHaveAttribute(
      "src",
      expect.stringMatching(/^data:image\/png;base64,/),
    );
  });

  it("renders file mode uploads as rows even when an uploaded file is an image", async () => {
    render(<ControlledFileUpload mode="file" />);

    fireEvent.change(screen.getByLabelText("Upload files"), {
      target: {
        files: [
          createFile("screen.png", "image/png"),
          createFile("notes.pdf", "application/pdf"),
        ],
      },
    });

    expect(await screen.findByText("screen.png")).toBeInTheDocument();
    expect(screen.getByText("notes.pdf")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Preview image" })).not.toBeInTheDocument();
    expect(screen.getAllByTestId("uploaded-file-row")).toHaveLength(2);
  });

  it("deletes uploaded items from the list", async () => {
    render(<ControlledFileUpload mode="file" />);

    fireEvent.change(screen.getByLabelText("Upload files"), {
      target: {
        files: [createFile("notes.pdf", "application/pdf")],
      },
    });

    expect(await screen.findByText("notes.pdf")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Remove file" }));

    await waitFor(() => {
      expect(screen.queryByText("notes.pdf")).not.toBeInTheDocument();
    });
  });

  it("rejects non-image files in image mode and caps files at the configured maximum", async () => {
    render(<ControlledFileUpload mode="image" accept="image/*" />);

    fireEvent.change(screen.getByLabelText("Upload files"), {
      target: {
        files: [
          createFile("one.png", "image/png"),
          createFile("two.png", "image/png"),
          createFile("three.png", "image/png"),
          createFile("four.png", "image/png"),
          createFile("five.png", "image/png"),
          createFile("six.png", "image/png"),
          createFile("notes.pdf", "application/pdf"),
        ],
      },
    });

    expect(await screen.findByText("Only image files are supported.")).toBeInTheDocument();
    expect(screen.getByText("You can upload up to 5 files.")).toBeInTheDocument();
    expect(screen.getByText("one.png")).toBeInTheDocument();
    expect(screen.getByText("five.png")).toBeInTheDocument();
    expect(screen.queryByText("six.png")).not.toBeInTheDocument();
    expect(screen.queryByText("notes.pdf")).not.toBeInTheDocument();
  });
});
