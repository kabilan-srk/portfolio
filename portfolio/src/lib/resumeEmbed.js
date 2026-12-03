// Drive's /view page refuses to be framed; its /preview page is the embeddable form of the same file.
export function resumeEmbedUrl(url) {
  if (!url) return '';
  const m = url.match(/^https:\/\/drive\.google\.com\/file\/d\/([\w-]+)\//);
  return m ? `https://drive.google.com/file/d/${m[1]}/preview` : url;
}
