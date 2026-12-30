# 6 · Admin guide: editing the site

[← Domain and email](05-domain-and-email.md) · [README](../README.md) · Next: [Features →](07-features.md)

Open **https://www.sivaneshakumar.in/admin** and log in. The login lasts 12 hours. Changes appear on the live site within seconds of clicking **Save**, with no redeploy needed.

![Admin login](images/admin-login.jpg)

| Tab | What you can do |
|---|---|
| **Stats** | Visitors, page views, chat questions and messages over 7/30/90 days. Most-viewed projects, top pages, where visitors come from, mobile vs desktop, and the latest questions people asked the AI |
| **Messages** | Contact-form messages: mark read/unread, reply (opens your email app), delete |
| **Profile** | Name, roles, tagline, about, email, location, links, **profile photo** |
| **Projects** | Add/edit/reorder projects: description, tech, links, screenshots. All optional: case-study URL (slug), demo video (YouTube, Vimeo, Loom or .mp4), Problem / Approach / Results / What I'd improve |
| **Experience, Research, Skills, Education, Stats, Awards, Leadership, Books** | Edit each section. Each one can be reset to the original copy |
| **Blog** | Word-style editor with headings, colours, tables, code, images (paste/drag), captions. Cover image, tags, featured flag, draft or publish. Ctrl+S saves |
| **Resume** | Choose what visitors download: the uploaded PDF, or the built-in editable resume. Uploading a new PDF deletes the old one |
| **Tailor resume** | Paste or upload a job description (text, PDF, Word or image), get a tailored copy of your resume with ATS scores, edit it and download it as PDF or Word. **Nothing is saved.** |
| **Account** | Log out. The password itself is changed on Render (`ADMIN_PASSWORD`) |

## Changing the profile photo

```mermaid
stateDiagram-v2
  [*] --> Choose: Replace
  Choose --> Edit: JPG / PNG / WebP
  Choose --> Upload: GIF / SVG
  Edit --> Preview: Preview
  Preview --> Edit: Back to edit
  Edit --> [*]: Cancel
  Preview --> Upload: Approve and update
  Upload --> Save: Click Save
  Save --> [*]: Live on site
```

1. **Profile → Replace**, then choose a photo.
2. The editor opens:
   - **Crop:** drag to move, scroll or slide to zoom. Shape: square, 4:5, 3:4 or original. The circle shows the round crop
   - **Rotate / flip / straighten**
   - **Brightness, contrast, saturation, warmth.** Double-click a slider to reset it
3. **Preview** shows it large, round, small and as the full crop.
4. **Approve & update** uploads it. Then click **Save**.

GIF and SVG files skip the editor.

## Adding a blog post

```mermaid
flowchart LR
  W[Write in editor] --> C{Cover image?}
  C -- yes --> P[Publish]
  C -- no --> AUTO[Share card generated] --> P
  P --> B["/blog page"]
  P --> H[Home page if featured]
  P --> RSS[RSS feed]
  P --> SM[Sitemap]
  P --> AI[Chatbot knowledge]
```

**Blog → New post** → write → add a cover (optional; without one, a share card is generated) → tags → **Publish**.
New posts appear on `/blog`, the home page (if featured), the RSS feed (`/rss.xml`), the sitemap and the chatbot's knowledge.

## Good habits
- Images are compressed automatically, so there's no need to resize them first.
- Leave optional project fields empty instead of writing placeholder text.
- Check **Stats** weekly to see which projects people open.
