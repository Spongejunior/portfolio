# Admin guide

Sign in at `/admin`. Saved changes appear on the website straight away.

## First things to do

1. **Site settings → Change password.** Replace the generated password, then delete `ADMIN_PASSWORD` from `backend/.env`.
2. **Profile and links.** Add your LinkedIn and GitHub links and your WhatsApp number. Upload your CV and photo.
3. **Projects.** Open each project and add its live demo and GitHub links, technologies and screenshots.

## How things behave

| You do this | Visitors see |
|---|---|
| Leave a link, phone number or CV empty | No button for it |
| Save a project as **Draft** | Nothing, until you set it to **Published** |
| Tick **Feature on the home page** | The project on the home page (the first four, in your order) |
| Leave a skill's proficiency empty | Only the skill's name |
| Use **Change order** | Items in that order |

- Files upload when you press **Save**. Images (JPG, PNG, WebP, AVIF) and PDFs can be up to 4 MB each.
- Replacing or removing a file deletes the old one for good. So does deleting a record.
- Changing a project's **web address name** breaks links people already have.

## Messages

Contact form messages are always saved under **Messages**, even if the email copy fails. Each message says whether a copy was emailed. Opening a message marks it as read.

## Before publishing work for an organization

Check that you may name the system publicly. Never upload screenshots that show real records, market data, names or passwords.

## After you graduate

Edit the note on your degree under **Education**, and the word "graduand" in your introduction and About text under **Profile and links**.
