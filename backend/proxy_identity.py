"""Forwarding headers are accepted only from explicitly trusted numeric peers."""
import ipaddress

def client_ip(peer,forwarded,trusted):
    try:
        address=ipaddress.ip_address(peer)
        allowed={ipaddress.ip_address(value.strip()) for value in trusted.split(',') if value.strip()}
        if address in allowed and forwarded and ',' not in forwarded:
            return str(ipaddress.ip_address(forwarded.strip()))
        return str(address)
    except ValueError:return peer
