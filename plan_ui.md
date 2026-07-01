# 🍽️ CariMakan UI Development Plan

## 📌 Tujuan

Membangun antarmuka aplikasi CariMakan yang modern, responsif, mudah digunakan, dan memiliki struktur kode yang scalable menggunakan React + Tailwind CSS.

---

# 🎯 Design Goals

- Responsive Mobile First
- Clean & Modern Design
- Reusable Components
- Fast User Experience
- Maintainable Code Structure
- Scalable untuk fitur baru

---

# 📂 Struktur Folder

```bash
src/
│
├── assets/
│   ├── images/
│   ├── icons/
│   └── logos/
│
├── components/
│   ├── common/
│   │   ├── Button.jsx
│   │   ├── Input.jsx
│   │   ├── Badge.jsx
│   │   ├── Loader.jsx
│   │   └── Modal.jsx
│   │
│   ├── layout/
│   │   ├── Navbar.jsx
│   │   ├── Footer.jsx
│   │   ├── Sidebar.jsx
│   │   └── MobileMenu.jsx
│   │
│   └── food/
│       ├── FoodCard.jsx
│       ├── FoodList.jsx
│       ├── FoodFilter.jsx
│       └── FoodDetail.jsx
│
├── pages/
│   ├── Home.jsx
│   ├── Explore.jsx
│   ├── Detail.jsx
│   ├── Favorites.jsx
│   ├── Login.jsx
│   ├── Register.jsx
│   ├── Profile.jsx
│   └── Dashboard.jsx
│
├── layouts/
│   ├── MainLayout.jsx
│   └── AuthLayout.jsx
│
├── services/
├── routes/
├── hooks/
├── context/
├── utils/
└── styles/
```

---

# 🎨 Design System

## Color Palette

```js
colors: {
  primary: "#F97316",
  secondary: "#FB923C",
  dark: "#1F2937",
  light: "#F9FAFB",
  success: "#22C55E",
  danger: "#EF4444"
}
```

---

## Typography

### Heading

```html
text-4xl font-bold
```

### Sub Heading

```html
text-2xl font-semibold
```

### Body Text

```html
text-base text-gray-600
```

---

# 🏠 Home Page

## Components

- Navbar
- Hero Section
- Search Bar
- Category Menu
- Popular Foods
- Recommended Foods
- Footer

## Layout

```txt
Navbar

Hero Section

Search Bar

Categories

Popular Foods

Recommended Foods

Footer
```

---

# 🔍 Explore Page

## Features

- Search makanan
- Filter kategori
- Filter harga
- Filter rating

## Layout

```txt
-----------------------------------
Sidebar Filter | Food Grid
-----------------------------------
```

## Grid

```html
grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6
```

---

# 🍔 Food Card

## Component

FoodCard.jsx

### Content

- Gambar makanan
- Nama makanan
- Rating
- Harga
- Tombol Detail
- Tombol Favorite

### Style

```html
bg-white
rounded-2xl
shadow-lg
hover:shadow-2xl
transition-all
duration-300
```

---

# 📄 Detail Page

## Sections

- Hero Image
- Nama Makanan
- Rating
- Harga
- Deskripsi
- Informasi Restoran
- Tombol Favorite

## Layout

```txt
Image

Food Information

Description

Restaurant Information
```

---

# ❤️ Favorites Page

## Features

- List makanan favorit
- Hapus favorit
- Search favorit

## Layout

```txt
My Favorites

Food Grid
```

---

# 👤 Profile Page

## Sections

- Foto Profil
- Nama
- Email
- Riwayat Favorit
- Pengaturan Akun

## Layout

```txt
Profile Card

Account Information

Favorite History
```

---

# 🔐 Authentication

## Login Page

### Components

- Email Input
- Password Input
- Login Button

### Layout

```txt
--------------------------------
Image | Login Form
--------------------------------
```

---

## Register Page

### Components

- Name
- Email
- Password
- Confirm Password

---

# 📊 Dashboard Admin

## Statistics

- Total User
- Total Food
- Total Favorite

## Components

- Sidebar
- StatCard
- Table User
- Table Food

---

# 🧭 Navbar

## Menu

- Home
- Explore
- Favorites
- Profile

## Features

- Sticky Navbar
- Mobile Responsive
- Search Shortcut

### Style

```html
sticky top-0
backdrop-blur-md
bg-white/70
```

---

# 🌙 Dark Mode

## Implementation

Gunakan Tailwind Class Strategy

```js
darkMode: "class"
```

## Support

- Navbar
- Card
- Sidebar
- Form
- Dashboard

---

# ✨ Animation

## Library

```bash
npm install framer-motion
```

## Usage

### Card Hover

```jsx
<motion.div
  whileHover={{ scale: 1.03 }}
>
```

### Page Transition

```jsx
<motion.div
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
>
```

---

# 📱 Responsive Breakpoints

| Device | Width |
|----------|----------|
| Mobile | < 640px |
| Tablet | 640px - 1024px |
| Desktop | > 1024px |

---

# 🚀 Development Roadmap

## Phase 1

- Setup Layout
- Navbar
- Footer
- Home Page

## Phase 2

- Food Card
- Food Detail
- Explore Page

## Phase 3

- Authentication
- Favorites
- Profile

## Phase 4

- Dashboard Admin

## Phase 5

- Dark Mode
- Animation
- Optimization

---

# ✅ Checklist

- [ ] Responsive Design
- [ ] Reusable Components
- [ ] Tailwind CSS Setup
- [ ] Food Listing
- [ ] Search Feature
- [ ] Filter Feature
- [ ] Detail Page
- [ ] Favorite System
- [ ] Authentication
- [ ] Dashboard
- [ ] Dark Mode
- [ ] Animation
- [ ] Deployment

---

# Final Result

Target akhir aplikasi:

✅ Modern Food App  
✅ Responsive Mobile First  
✅ Professional UI/UX  
✅ Reusable Component Architecture  
✅ Tailwind Best Practice  
✅ Easy Maintenance  
✅ Ready for Portfolio Project