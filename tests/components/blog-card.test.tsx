/* eslint-disable @next/next/no-img-element */
import { render, screen } from "@testing-library/react";
import { BlogCard } from "@/features/blog/components/blog-card";

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: React.PropsWithChildren<{ href: string } & React.AnchorHTMLAttributes<HTMLAnchorElement>>) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock("next/image", () => ({
  default: (props: React.ImgHTMLAttributes<HTMLImageElement> & { src: string }) => {
    const { alt, src, width, height, blurDataURL, priority, ...imgProps } = props;
    void width;
    void height;
    void blurDataURL;
    void priority;

    return <img alt={alt} src={src} {...imgProps} />;
  },
}));

describe("BlogCard", () => {
  const blog = {
    slug: "sample-post",
    title: "Sample post title",
    description: "A short description for the sample post.",
    date: "2026-05-23",
    author: {
      name: "StartKit Team",
      src: "/avatar.jpeg",
    },
  };

  it("renders blog metadata without injecting script tags", () => {
    const { container } = render(
      <BlogCard
        blog={{
          ...blog,
          image: "/starter/sample.png",
        }}
      />,
    );

    expect(screen.getByRole("link", { name: /Sample post title/ })).toHaveAttribute(
      "href",
      "/blog/sample-post",
    );
    expect(container.querySelector("script")).not.toBeInTheDocument();
  });

  it("does not nest a logo link inside the blog card link when no image is configured", () => {
    const { container } = render(<BlogCard blog={blog} />);

    expect(screen.getByRole("link", { name: /Sample post title/ })).toHaveAttribute(
      "href",
      "/blog/sample-post",
    );
    expect(container.querySelector("a a")).not.toBeInTheDocument();
  });
});
