FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production RULEBOOK_HOST=0.0.0.0 PORT=8787 RULEBOOK_DATA_DIR=/var/lib/rulebook
RUN install -d -m 0700 -o node -g node /var/lib/rulebook
COPY --chown=node:node server.mjs accounts.mjs account.js app.js content.js index.html style.css hero-prism.jpg ./
USER node
EXPOSE 8787
VOLUME ["/var/lib/rulebook"]
CMD ["node", "server.mjs"]
