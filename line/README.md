# Pocket FreeNet on your own line

By Jeffrey Dyer · [Make a Pocket FreeNet page](https://coolcode.ca/slowweb/pocket-freenet/)

This Python 3.10+ server needs no packages. Start with the saved Halifax example. Open http://127.0.0.1:8095/ in your browser.

```sh
git clone --depth 1 https://github.com/jsdyer/slowweb.git
cd slowweb
python3 line/serve.py
```

Save your own HTML or plain text issue from the browser editor. Point the server to your copy and slow it to 1,200 bits per second.

```sh
python3 line/serve.py ~/Downloads/pocket.txt --kbps 1.2
```

For a trusted private LAN, use a specific local IPv4 address assigned to your computer. Replace the example IP on both devices. Open the printed address on the second device.

```sh
python3 line/serve.py ~/Downloads/pocket.html --bind 192.168.1.23 --port 8095 --kbps 14.4
```

Anyone who can reach this port can read the issue over plain HTTP. Use only your own public-safe edition. Keep the server off public networks, avoid port forwarding and stop it with Ctrl+C. Old machines can open the plain text copy from removable media without a network.

The server reads the selected file once. Only GET / returns content. There is no proxy, file browser or upload endpoint. Restart to switch editions. The response body is paced in chunks of at most 64 bytes for each connection. HTTP headers are sent immediately. Caching, modem compression and phone-line effects are outside this simulation.
