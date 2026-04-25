import { Lesson } from "./client.mjs"

$.ajax({
    type: 'get',
    url: '/id'
}).then(response1 => Lesson.receive(response1))