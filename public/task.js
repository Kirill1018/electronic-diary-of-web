import { Task } from "./client.mjs";

$.ajax({
    type: 'get',
    url: '/homework'
}).then(response => $.ajax({
    type: 'get',
    url: `http://localhost:3000/homeworks?id=${response.homId}`,
    headers: { 'csrf-prot': 'qwerty' }
}).then(message => Task.receive(message)))