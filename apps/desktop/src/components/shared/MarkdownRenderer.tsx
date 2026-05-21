import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Components } from "react-markdown";

interface Props {
  content: string;
}

export function MarkdownRenderer({ content }: Props) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={components}
    >
      {content}
    </ReactMarkdown>
  );
}

const components: Partial<Components> = {
  code({ className, children, ...props }) {
    const match = /language-(\w+)/.exec(className || "");
    const codeStr = String(children).replace(/\n$/, "");

    if (!match && !String(children).includes("\n")) {
      return (
        <code
          style={{
            background: "rgba(56, 189, 248, 0.1)",
            borderRadius: 3,
            padding: "1px 5px",
            fontSize: "0.9em",
            fontFamily: "'SF Mono', 'Fira Code', monospace",
            color: "#7dd3fc",
          }}
          {...props}
        >
          {children}
        </code>
      );
    }

    return (
      <div style={{ margin: "8px 0", borderRadius: 6, overflow: "hidden" }}>
        {match?.[1] && (
          <div
            style={{
              background: "rgba(56, 189, 248, 0.12)",
              padding: "2px 12px",
              fontSize: 11,
              color: "#7dd3fc",
              fontFamily: "monospace",
            }}
          >
            {match[1]}
          </div>
        )}
        <pre
          style={{
            background: "#0d1117",
            padding: "10px 14px",
            margin: 0,
            overflow: "auto",
            fontSize: 12,
            lineHeight: 1.5,
            fontFamily: "'SF Mono', 'Fira Code', monospace",
          }}
        >
          <code className={className} {...props}>
            {codeStr}
          </code>
        </pre>
      </div>
    );
  },

  a({ href, children }) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        style={{ color: "#38bdf8" }}
      >
        {children}
      </a>
    );
  },

  blockquote({ children }) {
    return (
      <blockquote
        style={{
          borderLeft: "3px solid #38bdf8",
          paddingLeft: 12,
          margin: "8px 0",
          color: "#7d8590",
        }}
      >
        {children}
      </blockquote>
    );
  },

  table({ children }) {
    return (
      <div style={{ overflowX: "auto", margin: "8px 0" }}>
        <table
          style={{
            borderCollapse: "collapse",
            width: "100%",
            fontSize: "0.9em",
          }}
        >
          {children}
        </table>
      </div>
    );
  },

  th({ children }) {
    return (
      <th
        style={{
          borderBottom: "2px solid rgba(56, 189, 248, 0.3)",
          padding: "6px 12px",
          textAlign: "left",
          fontWeight: 600,
        }}
      >
        {children}
      </th>
    );
  },

  td({ children }) {
    return (
      <td
        style={{
          borderBottom: "1px solid rgba(56, 189, 248, 0.12)",
          padding: "4px 12px",
        }}
      >
        {children}
      </td>
    );
  },

  hr() {
    return (
      <hr
        style={{
          border: "none",
          borderTop: "1px solid rgba(56, 189, 248, 0.15)",
          margin: "12px 0",
        }}
      />
    );
  },
};
