const client = require('./public/client.mjs')
const express = require('express')
const path = require('path')
const bodyParser = require('body-parser')
const session = require('express-session')
const app = express()
const csrfProt = client.csrfProt
app.use(express.static(path.join(__dirname, 'public')))
app.use(bodyParser.json())
app.use(session({
    secret: csrfProt,
    resave: false,
    saveUninitialized: true
}))
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')))
app.get('/id', (req, res) => res.send({ Id: req.session.Id }))
app.get('/subjects', client.Account.isAuthenticated, (req, res) => res.sendFile(path.join(__dirname, 'public', 'subjects.html')))
app.get('/lessons', client.Account.isAuthenticated, (req, res) => res.sendFile(path.join(__dirname, 'public', 'lessons.html')))
app.get('/homeworks', client.Account.isAuthenticated, (req, res) => res.sendFile(path.join(__dirname, 'public', 'homeworks.html')))
app.get('/homework', (req, res) => res.send(req.session.homework))
app.get('/task', client.Account.isAuthenticated, (req, res) => res.sendFile(path.join(__dirname, 'public', 'task.html')))
app.get('/work', client.Account.isAuthenticated, (req, res) => res.sendFile(path.join(__dirname, 'public', 'work.html')))
app.post('/', express.urlencoded({ extended: false }), (req, res) => { if (req.headers['csrf-prot'] === csrfProt) req.session.regenerate((err) => client.Session.regenerate(err, req, res)) })
app.post('/homework', req => { if (req.headers['csrf-prot'] === csrfProt) client.Check.post(req)})
app.listen(80)