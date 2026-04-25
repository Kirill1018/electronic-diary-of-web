export const csrfProt = 'qwerty'
const headers = {
    'Content-Type': 'application/json',
    'csrf-prot': csrfProt
}
export class Account {
    static isAuthenticated(req, res, next) {
        const session = req.session
        if (session.username && session.password) { next() }
        else next('route')
    }
}
export class Session {
    static regenerate(err, req, res) {
        if (err) { next(err) }
        const body = req.body
        req.session.Id = body.Id
        req.session.username = body.username
        req.session.password = body.password
        req.session.save()
        res.send('вход выполнен')
    }
}
export class Check {
    static post(req) {
        req.session.homework = req.body
        req.session.save()
    }
}
class LogIn {
    static append(data, username, password) {
        data.append('username', username)
        data.append('password', password)
    }
}
export class CheckIn {
    static send() {
        const formData = new FormData()
        LogIn.append(formData, $('#username').val(), $('#password').val())
        $.ajax({
            type: 'post',
            processData: false,
            contentType: false,
            cache: false,
            url: 'http://localhost:3000',
            data: formData,
            enctype: 'multipart/form-data',
            headers: { 'csrf-prot': csrfProt }
        }).then(response => $.ajax({
            type: 'post',
            url: '/',
            data: JSON.stringify(response),
            headers: headers
        }).then(message => {
            console.log(message)
            window.location.href = '/subjects'
        }))
    }
}
export class Subject {
    static receive(response2) {
        const groupId = response2.groupId
        $.ajax({
            type: 'get',
            url: `http://localhost:3000/passSubj?group=${groupId}`,
            headers: { 'csrf-prot': csrfProt }
        }).then(response3 => {
            for (let subject of response3) { $('#passSubj').append(`<li>${subject.name}</li>`) }
            $.ajax({
                type: 'get',
                url: `http://localhost:3000/currSubj?group=${groupId}`,
                headers: { 'csrf-prot': csrfProt }
            }).then(message => { for (let subject of message) $('#currSubj').append(`<li>${subject.name}</li>`) })
            })
        }
    }
export class Lesson {
    static receive(response1) {
        const id = response1.Id
        $.ajax({
            type: 'get',
            url: `http://localhost:3000/users?id=${id}`,
            headers: { 'csrf-prot': csrfProt }
        }).then(response2 => {
            const groupId = response2.groupId
            $.ajax({
                type: 'get',
                url: `http://localhost:3000/passSubj?group=${groupId}`,
                headers: { 'csrf-prot': csrfProt }
            }).then(response3 => $.ajax({
                type: 'get',
                url: `http://localhost:3000/currSubj?group=${groupId}`,
                headers: { 'csrf-prot': csrfProt }
            }).then(async response4 => {
                const responses = [response3, response4]
                for (let response of responses) for (let subject of response) await $.ajax({
                    type: 'get',
                    url: `http://localhost:3000/lessons?subject=${subject.Id}`,
                    headers: { 'csrf-prot': csrfProt }
                }).then(async response5 => { for (let lesson of response5) await $.ajax({
                    type: 'get',
                    url: `http://localhost:3000/users?id=${subject.userId}`,
                    headers: { 'csrf-prot': csrfProt }
                }).then(response6 => $.ajax({
                    type: 'get',
                    url: `http://localhost:3000/marks?lesson=${lesson.Id}&user=${id}`,
                    headers: { 'csrf-prot': csrfProt }
                }).then(message => {
                    const number = message.number
                    $('tbody').append(`
                        <tr>
                            <td>${new Date(lesson.date).toLocaleDateString()}</td>
                            <td>${lesson.theme}</td>
                            <td>${response6.username}</td>
                            <td>${number === null ? new String() : number}</td>
                        </tr>`)
                    }))
                })
            }))
        })
    }
}
class FileForm {
    static append(data, userId, homId, file, lodgeName) {
        data.append('userId', userId)
        data.append('homId', homId)
        data.append('file', file)
        data.append('lodgeName', lodgeName)
    }
}
class Homework {
    static set(id) { return {
        type: 'post',
        url: '/homework',
        data: JSON.stringify({ homId: id }),
        headers: headers
    }
}
}
class Uploading {
    static execute(event, id, homId) {
        const formData = new FormData()
        const file = event.target.files[0]
        FileForm.append(formData, id, homId, file, file.name)
        $.ajax({
            type: 'post',
            processData: false,
            contentType: false,
            cache: false,
            url: 'http://localhost:3000/file',
            data: formData,
            enctype: 'multipart/form-data',
            headers: { 'csrf-prot': csrfProt }
        }).then(async response => {
            console.log(response)
            await Checking.receive()
        })
    }
}
export class Checking {
    static async receive() {
        $('tbody').html(new String())
        $.ajax({
            type: 'get',
            url: '/id'
        }).then(response1 => {
            const id = response1.Id
            $.ajax({
                type: 'get',
                url: `http://localhost:3000/checking?user=${id}`,
                headers: { 'csrf-prot': csrfProt }
            }).then(async response2 => {
                let iterator = 0
                for (let item of response2) {
                    const workId = item.homId
                    await $.ajax({
                        type: 'get',
                        url: `http://localhost:3000/homeworks?id=${workId}`,
                        headers: { 'csrf-prot': csrfProt }
                    }).then(response3 => $.ajax({
                        type: 'get',
                        url: `http://localhost:3000/lessonById?id=${response3.lessId}`,
                        headers: { 'csrf-prot': csrfProt }
                    }).then(response4 => {
                        const subjId = response4.subjId
                        $.ajax({
                            type: 'get',
                            url: `http://localhost:3000/passSubjById?id=${subjId}`,
                            headers: { 'csrf-prot': csrfProt }
                        }).then(response5 => $.ajax({
                            type: 'get',
                            url: `http://localhost:3000/currSubjById?id=${subjId}`,
                            headers: { 'csrf-prot': csrfProt }
                        }).then(response6 => {
                            let userId = new Number()
                            if (response5.length > 0) userId = response5[0].userId
                            if (response6.length > 0) userId = response6[0].userId
                            $.ajax({
                                type: 'get',
                                url: `http://localhost:3000/users?id=${userId}`,
                                headers: { 'csrf-prot': csrfProt }
                            }).then(response7 => {
                                const mark = item.mark
                                const comment = item.comment
                                const tr = `
                                <tr>
                                    <td>${new Date(response4.date).toLocaleDateString()}</td>
                                    <td>${response4.theme}</td>
                                    <td>${response7.username}</td>
                                    <td>${mark}</td>
                                    <td>${comment === null ? new String() : comment}</td>
                                    <td>${new Date(response3.deadline).toLocaleDateString()}</td>
                                    <td>
                                        <button id="checkTask${iterator}">задание</button>
                                    </td>
                                </tr>`
                                const work = Homework.set(workId)
                                if (mark >= 4) {
                                    $('#homWithPosMark').append(tr)
                                    $(`#checkTask${iterator}`).on('click', () => $.ajax(work).then(window.location.href = '/task'))
                                    iterator++
                                }
                                else if (mark < 4) {
                                    if (mark === null) return
                                    $('#homWithBadMark').append(tr)
                                    $(`#checkTask${iterator}`).on('click', () => $.ajax(work).then(window.location.href = '/task'))
                                    iterator++
                                }
                            })
                        }))
                    }))
                }
                $.ajax({
                    type: 'get',
                    url: `http://localhost:3000/users?id=${id}`,
                    headers: { 'csrf-prot': csrfProt }
                }).then(response8 => {
                    const groupId = response8.groupId
                    $.ajax({
                        type: 'get',
                        url: `http://localhost:3000/passSubj?group=${groupId}`,
                        headers: { 'csrf-prot': csrfProt }
                    }).then(response9 => $.ajax({
                        type: 'get',
                        url: `http://localhost:3000/currSubj?group=${groupId}`,
                        headers: { 'csrf-prot': csrfProt }
                    }).then(async response10 => {
                        const responses = [response9, response10]
                        for (let response of responses) for (let subject of response) await $.ajax({
                            type: 'get',
                            url: `http://localhost:3000/lessons?subject=${subject.Id}`,
                            headers: { 'csrf-prot': csrfProt }
                        }).then(async response11 => { for (let lesson of response11) await $.ajax({
                            type: 'get',
                            url: `http://localhost:3000/homByLess?lesson=${lesson.Id}`,
                            headers: { 'csrf-prot': csrfProt }
                        }).then(async response12 => {
                            for (let i = 0; i < response12.length; i++) for (let checking of response2) if (response12[i].Id === checking.homId) {
                                response12.splice(i, 1)
                                i--
                                break
                            }
                            for (let homework of response12) {
                                const homId = homework.Id
                                await $.ajax({
                                    type: 'get',
                                    url: `http://localhost:3000/homeworks?id=${homId}`,
                                    headers: { 'csrf-prot': csrfProt }
                                }).then(response13 => $.ajax({
                                    type: 'get',
                                    url: `http://localhost:3000/lessonById?id=${response13.lessId}`,
                                    headers: { 'csrf-prot': csrfProt }
                                }).then(response14 => {
                                    const subjId = response14.subjId
                                    $.ajax({
                                        type: 'get',
                                        url: `http://localhost:3000/passSubjById?id=${subjId}`,
                                        headers: { 'csrf-prot': csrfProt }
                                    }).then(response15 => $.ajax({
                                        type: 'get',
                                        url: `http://localhost:3000/currSubjById?id=${subjId}`,
                                        headers: { 'csrf-prot': csrfProt }
                                    }).then(response16 => {
                                        let userId = new Number()
                                        if (response15.length > 0) userId = response15[0].userId
                                        if (response16.length > 0) userId = response16[0].userId
                                        $.ajax({
                                            type: 'get',
                                            url: `http://localhost:3000/users?id=${userId}`,
                                            headers: { 'csrf-prot': csrfProt }
                                        }).then(message => {
                                            const deadline = response13.deadline
                                            if (new Date(deadline) > new Date()) {
                                                $('#hometasksNeedToBeSubm').append(`
                                                    <tr>
                                                        <td>${new Date(response14.date).toLocaleDateString()}</td>
                                                        <td>${response14.theme}</td>
                                                        <td>${message.username}</td>
                                                        <td>${new Date(deadline).toLocaleDateString()}</td>
                                                        <td>
                                                            <button id="homeTask${iterator}">задание</button>
                                                        </td>
                                                        <td>
                                                            <input type="file" id="uploading${iterator}">
                                                        </td>
                                                        <td>
                                                            <button id="exHomeTask${iterator}">выполнить</button>
                                                        </td>
                                                    </tr>`)
                                                    const homeTask = Homework.set(homId)
                                                    $(`#homeTask${iterator}`).on('click', () => $.ajax(homeTask).then(window.location.href = '/task'))
                                                    $(`#uploading${iterator}`).on('change', event => Uploading.execute(event, id, homId))
                                                    $(`#exHomeTask${iterator}`).on('click', () => $.ajax(homeTask).then(window.location.href = '/work'))
                                                    iterator++
                                                }
                                            })
                                        }))
                                    }))
                                }
                            })
                        })
                    }))
                })
            })
        })
    }
}
export class Task {
    static receive(message) {
        const task = message.task.split('\n').join('<br>')
        $('a').html(task)
    }
}
export class Style {
    static css() {
        $('textarea').css('width', window.innerWidth)
        $('textarea').css('height', window.innerHeight)
    }
}
class Form {
    static append(data, userId, homId, content) {
        data.append('userId', userId)
        data.append('homId', homId)
        data.append('content', content)
    }
}
class Message {
    static receive(message) {
        console.log(message)
        window.location.href = '/homeworks'
    }
}
class Data {
    static complete(id, homId, val) {
        const formData = new FormData()
        Form.append(formData, id, homId, val)
        $.ajax({
            type: 'post',
            processData: false,
            contentType: false,
            cache: false,
            url: 'http://localhost:3000/homework',
            data: formData,
            enctype: 'multipart/form-data',
            headers: { 'csrf-prot': csrfProt }
        }).then(message => Message.receive(message))
    }
}
export class Work {
    static send() {
        const val = $('textarea').val()
        if (val === '') return
        $.ajax({
            type: 'get',
            url: '/id'
        }).then(response1 => $.ajax({
            type: 'get',
            url: '/homework'
        }).then(response2 => Data.complete(response1.Id, response2.homId, val)))
    }
}