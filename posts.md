---
layout: page
title: "Posts"
permalink: /posts/
---

<div>

  <ul class="post-list">
    {% for post in site.posts %}
    <a class="post-meta" href="{{ post.url | prepend: site.baseurl }}">
       <li>[{{ post.date | date: "%b %-d, %Y" }}] {{ post.title }}</li>
    </a>


    {% endfor %}
  </ul>

</div>

