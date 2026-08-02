import { ExternalLink, X, Check, Copy, FolderOpen } from 'lucide-react';
import React, { useState } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';

const MessageBubble = ({ role, content, images, artifacts = [], onOpenArtifact }) => {
    const isUser = role === "user";
    const normalizedContent = (content || "").replace(/\[\s*image\s*:\s*([^\]]+)\]/gi, "Image: $1");
    const hasArtifacts = !isUser && Array.isArray(artifacts) && artifacts.length > 0;

    const [lightBox, setLightBox] = useState(null);
    const [copiedCode, setCopiedCode] = useState("");

    const copyCode = async (code) => {
        await navigator.clipboard.writeText(code);
        setCopiedCode(code);
        setTimeout(() => {
            setCopiedCode("");
        }, 2000);
    }

    return (
        <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
            <div
                className={`w-fit max-w-[92vw] md:max-w-[72%]
      px-4 py-2.5 rounded-2xl
      break-words overflow-hidden
      leading-relaxed
      ${isUser
                        ? "bg-gradient-to-br from-indigo-500 to-violet-700 text-white rounded-tr-sm"
                        : "text-slate-200 rounded-tl-sm"
                    }`}
            >
                {images && images.length > 0 && (
                    <div className="flex flex-wrap gap-3 mt-4">
                        {images?.map((image, index) => (
                            <img key={index} src={image} alt={`image-${index}`}
                                onClick={() => setLightBox(image)}
                                loading="lazy"
                                onError={(e) => e.currentTarget.remove()}
                                className="w-40 h-28 rounded-xl object-cover border border-white/10 cursor-zoom-in
                            hover:opacity-90 transition"
                            />
                        ))}
                    </div>
                )}
                <Markdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                        h1: ({ children }) => (
                            <h1 className="text-3xl font-bold mt-5 mb-3">{children}</h1>
                        ),
                        h2: ({ children }) => (
                            <h2 className="text-2xl font-semibold mt-4 mb-2">{children}</h2>
                        ),
                        h3: ({ children }) => (
                            <h3 className="text-xl font-semibold mt-3 mb-1">{children}</h3>
                        ),
                        p: ({ children }) => (
                            <p className="mt-2 mb-3 whitespace-pre-wrap break-words">{children}</p>
                        ),
                        ul: ({ children }) => (
                            <ul className="list-disc pl-5 space-y-1 my-2">{children}</ul>
                        ),
                        ol: ({ children }) => (
                            <ol className="list-decimal pl-5 space-y-1 my-2">{children}</ol>
                        ),
                        table: ({ children }) => (
                            <div className="overflow-x-auto my-6 rounded-xl border border-slate-700 shadow-lg">
                                <table className="w-full border-collapse text-left">
                                    {children}
                                </table>
                            </div>
                        ),
                        thead: ({ children }) => (
                            <thead className="bg-white/5 border-white/10">
                                {children}
                            </thead>
                        ),
                        tbody: ({ children }) => (
                            <tbody className="">
                                {children}
                            </tbody>
                        ),
                        tr: ({ children }) => (
                            <tr className="border-b border-slate-700 hover:bg-slate-900 transition-colors duration-200">
                                {children}
                            </tr>
                        ),
                        th: ({ children }) => (
                            <th className="border border-slate-700 px-5 py-4 font-semibold text-white whitespace-nowrap">
                                {children}
                            </th>
                        ),
                        td: ({ children }) => (
                            <td className="border border-slate-700 px-5 py-4 text-slate-300 align-top">
                                {children}
                            </td>
                        ),
                        a: ({ href, children }) => (
                            <a href={href} target="_blank" rel="noopener noreferrer" className="text-indigo-400 underline hover:text-indigo-300 transition-colors duration-200">
                                {children}
                                <ExternalLink size={16} className="inline-block ml-1" />
                            </a>
                        ),
                        code({ className, children }) {
                            console.log(children)
                            const value = String(children)
                                .replace(/^\s*```[^\n]*\n/, "")
                                .replace(/\n```\s*$/, "")
                                .trim();

                            if (!className) {
                                return (
                                    <code className="px-1.5 py-0.5 rounded bg-white/10 text-pink-400">
                                        {value}
                                    </code>
                                );
                            };

                            const language = className.replace("language-", "");
                            return (
                                <div className="my-4 overflow-hidden rounded-xl border border-white/10 bg-[#111318]">
                                    <div className="flex items-center justify-between bg-[#1b1d24] border-b border-white/10 px-4 py-2">
                                        <span className="uppercase text-xs text-slate-400">
                                            {language}
                                        </span>

                                        <button className="flex items-center gap-1 text-xs cursor-pointer" onClick={() => copyCode(value)}>
                                            {copiedCode === value ? (
                                                <>
                                                    <Check size={14} />
                                                    Copied
                                                </>
                                            ) : (
                                                <>
                                                    <Copy size={14} />
                                                    Copy
                                                </>
                                            )}
                                        </button>
                                    </div>
                                    <SyntaxHighlighter
                                        language={language}
                                        style={oneDark}
                                        wrapLongLines
                                        showLineNumbers
                                        customStyle={{
                                            margin: 0,
                                            padding: "16px",
                                            backgroundColor: "#0d1117",
                                            fontSize: "13px",
                                        }}
                                    >
                                        {value}
                                    </SyntaxHighlighter>
                                </div>
                            );
                        },

                        img: ({ src, alt }) => {
                            if (!src) return null;
                            return (
                                <img
                                    src={src}
                                    alt={alt}
                                    onClick={() => setLightBox(src)}
                                    loading="lazy"
                                    onError={(e) => e.currentTarget.remove()}
                                    className="w-100 h-68 rounded-xl object-cover border border-white/10 cursor-zoom-in hover:opacity-90 transition"
                                />
                            );
                        },
                    }}
                >
                    {normalizedContent}
                </Markdown>

                {hasArtifacts && (
                    <div className="mt-2">
                        <button
                            onClick={() => onOpenArtifact?.(artifacts)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] rounded-md cursor-pointer border border-white/10 bg-white/5 hover:bg-white/10 transition-colors"
                        >
                            <FolderOpen size={13} />
                            Open Code
                        </button>
                    </div>
                )}
            </div>

            {lightBox && (
                <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6">
                    <button
                        className="absolute top-5 right-5 text-white/80 hover:text-white bg-white/10 rounded-full p-2"
                        onClick={() => setLightBox(null)}
                    >
                        <X />
                    </button>

                    <img
                        src={lightBox}
                        className="max-w-[90vw] max-h-[85vh] rounded-2xl border border-white/10 shadow-2xl object-contain"
                    />
                </div>
            )}

        </div>
    );
}

export default MessageBubble
