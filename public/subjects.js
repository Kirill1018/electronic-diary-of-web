import { csrfProt, Subject } from "./client.mjs"

$.ajax({
    type: 'get',
    url: '/id',
}).then(response1 => $.ajax({
    type: 'get',
    url: `http://localhost:3000/users?id=${response1.Id}`,
    headers: { 'csrf-prot': csrfProt }
}).then(response2 => Subject.receive(response2)))