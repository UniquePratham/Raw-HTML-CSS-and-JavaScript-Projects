// The chat server is not deployed, so the page has to survive without it.
// Point SOCKET_URL at a running instance of Server/index.js to go live.
const SOCKET_URL = window.MSGBIES_SOCKET_URL || "http://localhost:8000";
const socket = typeof io === "function"
  ? io(SOCKET_URL, { transports: ["websocket"], reconnectionAttempts: 2, timeout: 4000 })
  : null;
const inputMessage = document.getElementById('inputMessage');
const btn = document.getElementById('btn');
const messageContainer = document.querySelector('.container');
const headingnavContainer = document.querySelector('.headingnavContainer');
const title = document.querySelector('title');
// const playAudio = (music) => {
//     var audio = new Audio(music);
//     audio.play();
// }
let finalGender;
const process1 = (n, g) => {
    if (!socket) return;
    socket.emit('genderDecide', g);
    socket.emit('newuserJoined', n);
}
const displayName = (ge, co, nam) => {
    headingnavContainer.style.display = "flex";
    headingnavContainer.innerHTML = `<i class="fa fa-2x fa-${ge} ${co}" id="faNav"></i>
    <h2 class="navHeading">Hello, ${nam}</h2>`;
    title.innerText = `Hello, ${nam} - MsgBies`;
}
// Cancelling used to call location.reload(), which re-ran this block and
// prompted again — an endless loop the user could not escape. Cancelling now
// leaves the page as a static preview instead.
const askToJoin = () => {
    const name = prompt('Enter Your Name to Join !');
    if (name === null || !name.trim()) return false;

    const gender = prompt("Enter 'M' for Male or 'F' for Female !");
    if (gender === null) return false;

    const g = gender.trim().toLowerCase();
    if (g === 'm' || g === 'male') {
        finalGender = "Male";
        displayName('male', 'maleBlue', name.trim());
        process1(name.trim(), finalGender);
        return true;
    }
    if (g === 'f' || g === 'female') {
        finalGender = "Female";
        displayName('female', 'femalePink', name.trim());
        process1(name.trim(), finalGender);
        return true;
    }
    return false;
};
askToJoin();
const append = (message, position, trueFalse, songName) => {
    const messageElement = document.createElement('div');
    if (trueFalse === true) {
        messageElement.classList.add('center');
    }
    const messageinsideElement = document.createElement('div');
    messageElement.append(messageinsideElement);
    messageinsideElement.innerHTML = message;
    messageinsideElement.classList.add('message');
    messageinsideElement.classList.add(position);
    messageContainer.append(messageElement);
    // playAudio(songName);
    if (songName) {
        const audio = new Audio(songName);
        audio.play().catch(() => {});
    }
}
if (socket) socket.on('userJoined', data => {
    // playAudio('Img&Audio/joinedChat.mp3');
    if (data.finalgender == 'Male') {
        append(`<i class="fa fa-male maleBlue"></i>&nbsp;New User&nbsp;<i class="fa fa-arrow-right maleBlue"></i>&nbsp;<b>${data.Name}</b> Joined Chat`, 'center', true, 'Img&Audio/joinedChat.mp3');
    }
    else {
        append(`<i class="fa fa-female femalePink"></i>&nbsp;New User&nbsp;<i class="fa fa-arrow-right femalePink"></i>&nbsp;<b>${data.Name}</b> Joined Chat`, 'center', true, 'Img&Audio/joinedChat.mp3');
    }
})

if (socket) socket.on('messageReceived', data => {
    append(`<b>${data.Name}</b>:&nbsp;${data.Message}`, 'left', false, 'Img&Audio/newMessage.mp3');
    // playAudio('Img&Audio/newMessage.mp3');
});
if (socket) socket.on('lefttheChat', data => {
    // playAudio('Img&Audio/lefttheChat.mp3');
    if (data.Gender == "Male") {
        append(`<i class="fa fa-male maleBlue"></i>&nbsp;${data.Name} Left the Chat ...`, 'center', true, 'Img&Audio/lefttheChat.mp3');
    }
    else {
        append(`<i class="fa fa-female femalePink"></i>&nbsp;${data.Name} Left the Chat ...`, 'center', true, 'Img&Audio/lefttheChat.mp3');
    }
});

btn.addEventListener('click', () => {
    if (inputMessage.value == "") {
        inputMessage.removeAttribute('placeholder')
        inputMessage.setAttribute("placeholder", "Blank Message Cannot Be Sent !");
        setTimeout(() => {
            inputMessage.removeAttribute('placeholder')
            inputMessage.setAttribute("placeholder", "Enter Your Message !");
        }, 1500);
    }
    else {
        const Message = inputMessage.value;
        append(`<b>You</b>:&nbsp;${Message}`, 'right', false, "");
        if (socket) socket.emit('messageSend', Message);
        inputMessage.value = "";
    }
})
