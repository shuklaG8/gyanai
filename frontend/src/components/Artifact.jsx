import React, { useState } from 'react'
import { useSelector } from 'react-redux';
import { Check, Code2, Copy, Eye, PanelRightClose, PanelRightOpen, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import Editor from '@monaco-editor/react';

const Artifact = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { artifacts } = useSelector((state) => state.message);
  const [tab, setTab] = useState('code');
  const [activeFile, setActiveFile] = useState(0);
  const [copied, setCopied] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const primaryArtifact = Array.isArray(artifacts)
    ? artifacts.find((artifact) => artifact && typeof artifact === 'object')
    : null;
  const artifactFiles = Array.isArray(primaryArtifact?.files) ? primaryArtifact.files : [];

  const artifactTitle =
    (typeof primaryArtifact?.title === 'string' && primaryArtifact.title.trim()) ||
    (typeof primaryArtifact?.files?.[0]?.name === 'string' && primaryArtifact.files[0].name.trim()) ||
    'No artifact yet';

  if (!Array.isArray(artifacts) || artifacts.length === 0) return null;

  const selectedFile = artifactFiles?.[activeFile] || artifactFiles?.[0] || null;
  const selectedFileContent = selectedFile?.content || '';
  const htmlFile = artifactFiles?.find(f => f.name === "index.html");
  const cssFile = artifactFiles?.find(f => f.name === "style.css") || artifactFiles?.find(f => f.name === "styles.css");
  const jsFile = artifactFiles?.find(f => f.name === "script.js");
  const canPreview = Boolean(htmlFile);

  const previewDoc = `<!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>${cssFile?.content || ''}</style>
  </head>
  <body>
  ${htmlFile?.content || ''}
    <script>${jsFile?.content || ''}</script>
  </body>
  </html>`

  const detectLanguage = (fileName = "") => {
    const name = String(fileName).toLowerCase();

    if (name.endsWith(".html")) return "html";
    if (name.endsWith(".css")) return "css";
    if (name.endsWith(".js") || name.endsWith(".mjs") || name.endsWith(".cjs") || name.endsWith(".jsx")) return "javascript";
    if (name.endsWith(".ts") || name.endsWith(".tsx")) return "typescript";
    if (name.endsWith(".py")) return "python";
    if (name.endsWith(".java")) return "java";
    if (name.endsWith(".c")) return "c";
    if (name.endsWith(".cpp")) return "cpp";
    if (name.endsWith(".cs")) return "csharp";
    if (name.endsWith(".rb")) return "ruby";
    if (name.endsWith(".php")) return "php";
    if (name.endsWith(".go")) return "go";
    if (name.endsWith(".rs")) return "rust";
    if (name.endsWith(".json")) return "json";
    if (name.endsWith(".md")) return "markdown";
    if (name.endsWith(".xml")) return "xml";
    if (name.endsWith(".yml") || name.endsWith(".yaml")) return "yaml";
    if (name.endsWith(".sh")) return "shell";
    return "plaintext";
  }

  const handleCopy = async () => {
    if (!selectedFileContent) return;

    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(selectedFileContent);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = selectedFileContent;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }

      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (error) {
      console.error('Failed to copy content:', error);
      setCopied(false);
    }
  };

  const PanelContent = ({onClose}) => {
    return (
      <div className="flex flex-col h-full">
        {!collapsed ? (
          <>
            <div className="h-14 px-4 border-b border-white/[0.06] flex items-center gap-3 shrink-0">
              <button
                onClick={onClose ?? (() => setCollapsed(true))}
                className="flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] transition-colors duration-150 bg-transparent border-none cursor-pointer shrink-0"
                title="Collapse artifact panel"
              >
               {onClose ? <X size={20} /> : <PanelRightClose size={20} />}
              </button>
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <div className="flex items-center justify-center w-6 h-6 rounded-md bg-indigo-500/10 border border-indigo-500/20 shrink-0">
                  <Code2 size={12} className='text-indigo-400' />
                </div>
                <div className="text-[13px] font-medium text-slate-200 truncate" title={artifactTitle}>
                  {artifactTitle}
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md cursor-pointer transition-colors duration-150 bg-white/[0.04] border border-white/[0.06] hover:bg-white/[0.05]"
                  title={copied ? "Copied!" : "Copy to clipboard"}
                >
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                </button>
              </div>

              {canPreview &&
                <div className="flex items-center gap-1 bg-white/[0.04] border border-white/[0.06] p-1 rounded-lg">
                  <button
                    onClick={() => setTab('code')}
                    className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md cursor-pointer transition-colors duration-150
                ${tab === 'code' ? 'bg-indigo-500 text-white' : 'text-slate-500 hover:text-slate-200'}
              `}>
                    <Code2 size={11} /> Code
                  </button>

                  <button
                    onClick={() => setTab('preview')}
                    className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md cursor-pointer 
              transition-colors duration-150
                ${tab === 'preview' ? 'bg-indigo-500 text-white' : 'text-slate-500 hover:text-slate-200'}
              `}>
                    <Eye size={11} /> Preview
                  </button>
                </div>}

            </div>

            {tab === 'code' &&
              <div className="h-auto flex border-b border-white/[0.06] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden shrink-0" >
                {artifactFiles?.map((file, index) => (
                  <button
                    key={index}
                    onClick={() => setActiveFile(index)}
                    className={`px-4 py-2.5 text-[11px] font-medium whitespace-nowrap transition-colors duration-150 border-r border-white/[0.06] relative cursor-pointer bg-transparent
                    ${activeFile === index ? 'text-indigo-400' : 'text-slate-500 hover:text-slate-300'}`}
                  >
                    {file?.name}
                    {activeFile === index && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-400" />}
                  </button>
                ))}
              </div>}

            {/* Editor / Preview */}
            <div className="flex-1 overflow-hidden">
              <AnimatePresence mode="wait">
                {tab === "preview" && canPreview ? (
                  <motion.div key="preview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="w-full h-full">
                    <iframe title="preview" sandbox="allow-scripts" srcDoc={previewDoc} className="w-full h-full bg-white" />
                  </motion.div>
                ) : (
                  <motion.div key={`code-${activeFile}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="w-full h-full">
                    <Editor
                      height="100%"
                      language={detectLanguage(selectedFile?.name || "")}
                      value={selectedFileContent}
                      theme="vs-dark"
                      options={{
                        readOnly: true,
                        minimap: { enabled: false },
                        fontSize: 13,
                        wordWrap: 'on',
                        automaticLayout: true,
                        scrollBeyondLastLine: false,
                        lineNumbers: 'on',
                        renderLineHighlight: 'none',
                      }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

          </>
        ) : (
          <div className="hidden lg:flex h-full border-l border-white/[0.06] bg-[#0d0f14] flex-col items-center gap-3 py-4 shrink-0">
            <button
              onClick={() => setCollapsed(false)}
              className="flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] transition-colors duration-150 bg-transparent border-none cursor-pointer shrink-0"
              title={`Open artifact panel: ${artifactTitle}`}
            >
              <PanelRightOpen size={20} />
            </button>
          </div>
        )}
      </div>
    )
  }


  return (
    <>
      <button className="lg:hidden fixed bottom-24 right-4 z-40 flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 
    text-white text-[12px] font-medium shadow-lg shadow-indigo-500/20 border-none cursor-pointer transition-colors duration-150"
        onClick={() => setMobileOpen(!mobileOpen)}
        title="Toggle artifact panel"
      >
        <Code2 size={13} />
        View Code
      </button>

      <AnimatePresence>
        {mobileOpen && <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setMobileOpen(false)}
            className="lg:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.2 }}
            className="lg:hidden fixed inset-y-0 right-0 z-50 w-[88vw] max-w-[450px] border-l border-white/[0.06] overflow-hidden"
          >
            <PanelContent onClose={() => setMobileOpen(false)} />
          </motion.div>
        </>
        }
      </AnimatePresence>

      <motion.div
        initial={{ width: 450 }}
        animate={{ width: collapsed ? 48 : 450 }}
        transition={{ duration: 0.25, ease: "easeInOut" }}
        className="hidden lg:flex h-full border border-white/[0.06] flex-col overflow-hidden shrink-0 bg-[#0d0f14]"
      >
        <PanelContent />
      </motion.div>
    </>
  )
}

export default Artifact
