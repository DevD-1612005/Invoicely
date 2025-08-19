📄 Invoicely – Automated Invoice Generator

A full-stack web application to create, preview, and download professional invoices with ease.
Built as part of my Full Stack Development Internship Project (IIT Patna – GUVI, HCL Group).

🚀 Features

📝 Dynamic Form – Add client details & multiple invoice items.

👀 Live Preview – See invoices update in real time.

🧾 Tax Calculation – Automatic subtotal, tax, and grand total.

🎨 Branding Support – Upload your own logo for invoices.

🌙 Dark Mode – Switchable light/dark themes for better UX.

📥 PDF Export – Download invoices as professional PDFs.

💾 Database Integration – Save and manage invoices with MongoDB Atlas.

🛠️ Tech Stack

Frontend: HTML, CSS, JavaScript
Backend: Node.js, Express.js
Database: MongoDB Atlas
Version Control: Git + GitHub

📊 System Architecture
[ Client (HTML/CSS/JS) ] ⇄ [ Server (Node.js + Express) ] ⇄ [ Database (MongoDB Atlas) ]

🔄 Workflow

User inputs data (client + items)

Invoice preview generated in real time

Data stored in MongoDB Atlas

Backend generates professional PDF

User downloads or shares the final invoice

🖼️ Screenshots

(Add your screenshots here later with captions)

Form Input

Live Preview

PDF Download

⚙️ Setup & Installation

Clone the repo and install dependencies:

# Clone repo
git clone https://github.com/YOUR-USERNAME/invoicely.git
cd invoicely

# Install backend dependencies
cd server
npm install

# Start backend
npm start

# In another terminal: run frontend (if separate, else open index.html)


Add your MongoDB URI in a .env file:

MONGO_URI=your-mongodb-atlas-uri
PORT=5000

🚧 Challenges Faced

Connecting securely to MongoDB Atlas

Styling live preview to match professional invoice formats

Ensuring PDF accuracy & clean layout

📚 Learnings

Full-stack app development

REST API design & testing with Postman

UI/UX improvements & responsive design

Handling environment variables securely

🔮 Future Enhancements

Multi-user authentication (JWT)

Invoice sharing via email

Payment gateway integration

🙏 Acknowledgements

GUVI – A HCL Group Company for the internship opportunity

Mentors & Peers for guidance and feedback

👤 Author

Debangsu Das
B.Sc. CSDA, IIT Patna
