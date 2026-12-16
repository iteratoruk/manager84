// Outside the seal. Taps the cassette port of a running machine and gives back the tape as a UEF image.
const MASTER_RESET = 3;
const LEADER_HZ = 2400;

export function recordTape(session) {
    const { acia, model } = session._machine.processor;
    const sections = []; // each a leader, in seconds, and the bytes that follow it
    let transmitting = false;
    let lastSent = 0;

    // Tape that has gone past the head, in cycles. It stands still while the motor is off.
    let passed = 0;
    let motorStarted = session.cycles;
    const tapeTime = () => passed + (acia.motorOn ? session.cycles - motorStarted : 0);

    const setMotor = acia.setMotor.bind(acia);
    acia.setMotor = (on) => {
        passed = tapeTime();
        motorStarted = session.cycles;
        setMotor(on);
    };

    function send(byte) {
        const idle = tapeTime() - lastSent;
        // The line idles at the leader tone, so a silence longer than a byte is a leader.
        if (!sections.length) sections.push({ leader: 0, bytes: [] });
        else if (idle > 2 * acia.serialTransmitCyclesPerByte)
            sections.push({ leader: idle / model.cyclesPerSecond, bytes: [] });
        sections.at(-1).bytes.push(byte);
        lastSent = tapeTime();
    }

    const write = acia.write.bind(acia);
    acia.write = (addr, val) => {
        // Between blocks the MOS holds the chip in reset but goes on writing to it. Those bytes are never sent.
        if (!(addr & 1)) transmitting = (val & 3) !== MASTER_RESET;
        else if (transmitting) send(val);
        write(addr, val);
    };

    return { uef: () => toUef(sections) };
}

function toUef(sections) {
    const parts = [Buffer.from("UEF File!\0"), Buffer.from([10, 0])];
    for (const { leader, bytes } of sections) {
        if (leader) {
            const cycles = Buffer.alloc(2);
            cycles.writeUInt16LE(Math.round(leader * LEADER_HZ));
            parts.push(chunk(0x0110, cycles));
        }
        parts.push(chunk(0x0100, Buffer.from(bytes)));
    }
    return Buffer.concat(parts);
}

function chunk(id, body) {
    const header = Buffer.alloc(6);
    header.writeUInt16LE(id, 0);
    header.writeUInt32LE(body.length, 2);
    return Buffer.concat([header, body]);
}
