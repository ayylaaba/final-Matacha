# Use the official Nginx image
FROM nginx:alpine

# COPY config.conf /etc/nginx/nginx.conf
COPY config.conf /etc/nginx/nginx.conf

COPY ./ssl/crt.crt /etc/ssl/certs/crt.crt
COPY ./ssl/key.key /etc/ssl/private/key.key

# Expose port 80
EXPOSE 443 80

# Start nginx
CMD ["nginx", "-g", "daemon off;"]