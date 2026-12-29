# GremlinMonks

The official website of our hackathon team. Plain HTML, CSS and JavaScript, with no build step.

## Put it on GitHub Pages

1. Create a repository and upload these files to its top level, with `index.html` at the root.
2. Open **Settings**, then **Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, then `main` and `/ (root)`. Save.
4. After a minute or two the site is live at `https://<username>.github.io/<repository>/`.

To preview it on your computer, run `python3 -m http.server` in this folder and open `http://localhost:8000`.

## Add achievements and team members

Only someone with write access to this repository can edit the website.

1. Open the live website and select **Admin** at the bottom of the page.
2. Sign in with a GitHub access token (see below).
3. Add, edit, reorder or remove achievements and team members.
4. Select **Publish**. The site commits `content.json` and the photos to this repository, and visitors see them a minute or two later.

**Creating the token**

1. Go to **GitHub > Settings > Developer settings > Personal access tokens > Fine-grained tokens**.
2. Choose **Only select repositories** and pick this one.
3. Under repository permissions, set **Contents** to **Read and write**.

The token is sent only to GitHub and is kept until you close the tab. Do not share it or put it in a file here. Repository collaborators with write access can also edit.

If you use your own domain, set `repo: "username/repository"` in `data.js`.

## Other changes

- **Email, links and "How we work":** `data.js`
- **Other page text:** `index.html`
- **Background colours:** `palettes` near the end of `script.js`
- **Panel and text colours:** the top of `style.css`
