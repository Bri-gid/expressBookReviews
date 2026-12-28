const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();
const axios = require('axios');


// Register a new user
public_users.post("/register", (req, res) => {
    const { username, password } = req.body || {};
  
    if (!username && !password) {
      return res.status(400).json({ message: "Username and password are required" });
    }
    if (!username) {
      return res.status(400).json({ message: "Username is required" });
    }
    if (!password) {
      return res.status(400).json({ message: "Password is required" });
    }
    if (users.some((user) => user.username === username)) {
      return res.status(409).json({ message: "User already exists!" });
    }
  
    users.push({ username, password });
    return res.status(201).json({ message: "User successfully registered. Now you can login" });
  });

// Get the book list available in the shop
public_users.get('/',function (req, res) {
  //Write your code here
  return res.status(200).send(JSON.stringify(books, null, 4));
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn', function (req, res) {
    const isbn = req.params.isbn;
    const book = books[isbn];
  
    if (book) {
      return res.status(200).json(book);
    }
    return res.status(404).json({ message: "Book not found" });
  });
  
// Get book details based on author
public_users.get('/author/:author', function (req, res) {
    const author = req.params.author.toLowerCase();
    const matches = [];
  
    // Hint 1: get all the keys of the books object
    const keys = Object.keys(books);
  
    // Hint 2: iterate and check for a matching author
    keys.forEach((isbn) => {
      if (books[isbn].author.toLowerCase() === author) {
        matches.push({ isbn: isbn, ...books[isbn] });
      }
    });
  
    if (matches.length > 0) {
      return res.status(200).json(matches);
    }
    return res.status(404).json({ message: "No books found for this author" });
  });

// Get all books based on title
public_users.get('/title/:title', function (req, res) {
    const title = req.params.title.toLowerCase();
    const matches = [];
  
    const keys = Object.keys(books);
  
    keys.forEach((isbn) => {
      if (books[isbn].title.toLowerCase() === title) {
        matches.push({ isbn: isbn, ...books[isbn] });
      }
    });
  
    if (matches.length > 0) {
      return res.status(200).json(matches);
    }
    return res.status(404).json({ message: "No books found for this title" });
  });

//  Get book review
public_users.get('/review/:isbn', function (req, res) {
    const isbn = req.params.isbn;
    const book = books[isbn];
  
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }
    if (Object.keys(book.reviews).length === 0) {
      return res.status(200).json({ message: "No reviews found for this book." });
    }
    return res.status(200).json(book.reviews);
  });

  
  // Task 10: get the list of books using async-await with Axios
  const getAllBooks = async () => {
    const response = await axios.get('http://localhost:5000/');
    return response.data;
  };
  
  public_users.get('/async/books', async (req, res) => {
    try {
      const data = await getAllBooks();
      return res.status(200).send(JSON.stringify(data, null, 4));
    } catch (error) {
      return res.status(500).json({ message: "Error fetching books", error: error.message });
    }
  });

  const BASE_URL = 'http://localhost:5000';

  // Shared helper: fetch with Axios and pass on the status of any error
  const fetchAndSend = async (url, res) => {
    try {
      const response = await axios.get(url);
      return res.status(200).json(response.data);
    } catch (error) {
      if (error.response) {
        return res.status(error.response.status).json(error.response.data);
      }
      return res.status(500).json({ message: "Error fetching book details", error: error.message });
    }
  };
  
  // Task 11: get book details by ISBN using async-await with Axios
  public_users.get('/async/isbn/:isbn', async (req, res) => {
    const isbn = encodeURIComponent(req.params.isbn);
    await fetchAndSend(`${BASE_URL}/isbn/${isbn}`, res);
  });
  
  // Task 12: get book details by author using async-await with Axios
  public_users.get('/async/author/:author', async (req, res) => {
    const author = encodeURIComponent(req.params.author);
    await fetchAndSend(`${BASE_URL}/author/${author}`, res);
  });
  
  // Task 13: get book details by title using async-await with Axios
  public_users.get('/async/title/:title', async (req, res) => {
    const title = encodeURIComponent(req.params.title);
    await fetchAndSend(`${BASE_URL}/title/${title}`, res);
  });
module.exports.general = public_users;
