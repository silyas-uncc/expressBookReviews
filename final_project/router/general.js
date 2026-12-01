const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

const doesExist = (username) => {
  return users.some((user) => user.username === username);
};

// Internal endpoint used by Axios async/await & Promise handlers (Tasks 10-13)
public_users.get('/internal/books', (req, res) => {
  return res.status(200).json(books);
});

// Task 6: Register a new user
public_users.post("/register", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({
      message: "Unable to register user. Username and password are required.",
    });
  }

  if (!isValid(username)) {
    return res.status(400).json({ message: "Invalid username." });
  }

  if (doesExist(username)) {
    return res.status(404).json({ message: "User already exists!" });
  }

  users.push({ username, password });
  return res
    .status(200)
    .json({ message: "User successfully registered. Now you can login" });
});

// Task 1 & Task 10: Get the book list available in the shop using async/await with Axios
public_users.get('/', async function (req, res) {
  try {
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const response = await axios.get(`${baseUrl}/internal/books`);
    return res.status(200).send(JSON.stringify(response.data, null, 4));
  } catch (error) {
    return res.status(500).json({ message: "Error retrieving books" });
  }
});

// Task 2 & Task 11: Get book details based on ISBN using Promise callbacks with Axios
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  const baseUrl = `${req.protocol}://${req.get('host')}`;

  axios
    .get(`${baseUrl}/internal/books`)
    .then((response) => {
      const book = response.data[isbn];
      if (book) {
        return res.status(200).send(JSON.stringify(book, null, 4));
      }
      return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
    })
    .catch(() => {
      return res.status(500).json({ message: "Error retrieving book by ISBN" });
    });
});

// Task 3 & Task 12: Get book details based on author using async/await with Axios
public_users.get('/author/:author', async function (req, res) {
  const authorParam = req.params.author.toLowerCase();
  try {
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const response = await axios.get(`${baseUrl}/internal/books`);
    const allBooks = response.data;
    const keys = Object.keys(allBooks);
    const matchingBooks = [];

    for (const key of keys) {
      if (allBooks[key].author.toLowerCase() === authorParam) {
        matchingBooks.push({ isbn: key, ...allBooks[key] });
      }
    }

    if (matchingBooks.length > 0) {
      return res.status(200).send(JSON.stringify({ booksbyauthor: matchingBooks }, null, 4));
    }
    return res.status(404).json({ message: "No books found for this author" });
  } catch (error) {
    return res.status(500).json({ message: "Error retrieving books by author" });
  }
});

// Task 4 & Task 13: Get all books based on title using Promise callbacks with Axios
public_users.get('/title/:title', function (req, res) {
  const titleParam = req.params.title.toLowerCase();
  const baseUrl = `${req.protocol}://${req.get('host')}`;

  axios
    .get(`${baseUrl}/internal/books`)
    .then((response) => {
      const allBooks = response.data;
      const keys = Object.keys(allBooks);
      const matchingBooks = [];

      for (const key of keys) {
        if (allBooks[key].title.toLowerCase() === titleParam) {
          matchingBooks.push({ isbn: key, ...allBooks[key] });
        }
      }

      if (matchingBooks.length > 0) {
        return res.status(200).send(JSON.stringify({ booksbytitle: matchingBooks }, null, 4));
      }
      return res.status(404).json({ message: "No books found with this title" });
    })
    .catch(() => {
      return res.status(500).json({ message: "Error retrieving books by title" });
    });
});

// Task 5: Get book review
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  if (books[isbn]) {
    return res.status(200).send(JSON.stringify(books[isbn].reviews, null, 4));
  }
  return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
});

module.exports.general = public_users;
