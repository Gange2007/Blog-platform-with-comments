'use client';

import { useState, useEffect } from 'react';
import { Comment } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { commentApi } from '@/lib/api';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { Heart, Reply, Edit2, Trash2, MoreHorizontal, ChevronDown } from 'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';

interface CommentItemProps {
  comment: Comment;
  blogId: string;
  depth?: number;
  onReply: (parentId: string, parentName: string) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, content: string) => void;
}

function CommentItem({ comment, blogId, depth = 0, onReply, onDelete, onUpdate }: CommentItemProps) {
  const { user, isAuthenticated } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);
  const [liked, setLiked] = useState(user ? comment.likes.includes(user._id) : false);
  const [likeCount, setLikeCount] = useState(comment.likes.length);
  const [showReplies, setShowReplies] = useState(depth === 0);

  const handleLike = async () => {
    if (!isAuthenticated) { toast.error('Please login to like'); return; }
    try {
      await commentApi.toggleLike(comment._id);
      setLiked(!liked);
      setLikeCount(liked ? likeCount - 1 : likeCount + 1);
    } catch { toast.error('Failed to toggle like'); }
  };

  const handleSaveEdit = async () => {
    if (!editContent.trim()) return;
    try {
      await onUpdate(comment._id, editContent);
      setIsEditing(false);
    } catch { toast.error('Failed to update comment'); }
  };

  return (
    <div className={`flex gap-3 ${depth > 0 ? 'ml-8 mt-3' : ''}`}>
      <Link href={`/profile/${comment.author._id}`} className="flex-shrink-0">
        <Avatar className="h-8 w-8">
          <AvatarImage src={comment.author.profileImage} />
          <AvatarFallback className="text-xs bg-primary text-primary-foreground">
            {comment.author.name?.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
      </Link>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <Link href={`/profile/${comment.author._id}`} className="font-semibold text-sm hover:text-primary transition-colors">
            {comment.author.name}
          </Link>
          <span className="text-xs text-muted-foreground">
            {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
          </span>
          {comment.isEdited && <span className="text-xs text-muted-foreground">(edited)</span>}
        </div>

        {isEditing ? (
          <div className="space-y-2">
            <Textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="text-sm min-h-[80px]"
            />
            <div className="flex gap-2">
              <Button size="sm" onClick={handleSaveEdit}>Save</Button>
              <Button size="sm" variant="ghost" onClick={() => setIsEditing(false)}>Cancel</Button>
            </div>
          </div>
        ) : (
          <p className="text-sm text-foreground/90 leading-relaxed">{comment.content}</p>
        )}

        <div className="flex items-center gap-3 mt-2">
          <button
            onClick={handleLike}
            className={`flex items-center gap-1 text-xs transition-colors ${liked ? 'text-red-500' : 'text-muted-foreground hover:text-red-500'}`}
            aria-label="Like comment"
          >
            <Heart className={`h-3 w-3 ${liked ? 'fill-current' : ''}`} />
            {likeCount > 0 && likeCount}
          </button>

          {isAuthenticated && depth === 0 && (
            <button
              onClick={() => onReply(comment._id, comment.author.name)}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors"
            >
              <Reply className="h-3 w-3" />
              Reply
            </button>
          )}

          {comment.replies && comment.replies.length > 0 && depth === 0 && (
            <button
              onClick={() => setShowReplies(!showReplies)}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors"
            >
              <ChevronDown className={`h-3 w-3 transition-transform ${showReplies ? 'rotate-180' : ''}`} />
              {comment.replies.length} {comment.replies.length === 1 ? 'reply' : 'replies'}
            </button>
          )}

          {user && (user._id === comment.author._id || user.role === 'admin') && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="text-muted-foreground hover:text-foreground" aria-label="More options">
                  <MoreHorizontal className="h-3.5 w-3.5" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {user._id === comment.author._id && (
                  <DropdownMenuItem onClick={() => setIsEditing(true)}>
                    <Edit2 className="mr-2 h-3.5 w-3.5" />
                    Edit
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  onClick={() => onDelete(comment._id)}
                  className="text-destructive"
                >
                  <Trash2 className="mr-2 h-3.5 w-3.5" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {/* Replies */}
        <AnimatePresence>
          {showReplies && comment.replies && comment.replies.length > 0 && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mt-3 space-y-3 border-l-2 border-border pl-3"
            >
              {comment.replies.map((reply) => (
                <CommentItem
                  key={reply._id}
                  comment={reply}
                  blogId={blogId}
                  depth={1}
                  onReply={onReply}
                  onDelete={onDelete}
                  onUpdate={onUpdate}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export function CommentSection({ blogId }: { blogId: string }) {
  const { isAuthenticated, user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [replyTo, setReplyTo] = useState<{ id: string; name: string } | null>(null);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    loadComments();
  }, [blogId]);

  const loadComments = async () => {
    try {
      const { data } = await commentApi.getComments(blogId);
      setComments(data.data || []);
      setTotal(data.pagination?.total || (data.data?.length || 0));
    } catch {
      toast.error('Failed to load comments');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!newComment.trim() || isSubmitting) return;
    if (!isAuthenticated) { toast.error('Please login to comment'); return; }

    setIsSubmitting(true);
    try {
      await commentApi.createComment({
        content: newComment.trim(),
        blogId,
        parentId: replyTo?.id,
      });
      setNewComment('');
      setReplyTo(null);
      await loadComments();
      toast.success('Comment posted!');
    } catch {
      toast.error('Failed to post comment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this comment?')) return;
    try {
      await commentApi.deleteComment(id);
      await loadComments();
      toast.success('Comment deleted');
    } catch {
      toast.error('Failed to delete comment');
    }
  };

  const handleUpdate = async (id: string, content: string) => {
    try {
      await commentApi.updateComment(id, content);
      await loadComments();
      toast.success('Comment updated');
    } catch {
      throw new Error('Failed to update');
    }
  };

  return (
    <section className="mt-12">
      <h2 className="text-xl font-bold mb-6">{total} Comment{total !== 1 ? 's' : ''}</h2>

      {/* Comment form */}
      {isAuthenticated ? (
        <div className="flex gap-3 mb-8">
          <Avatar className="h-9 w-9 flex-shrink-0">
            <AvatarImage src={user?.profileImage} />
            <AvatarFallback className="bg-primary text-primary-foreground text-sm">
              {user?.name?.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-2">
            {replyTo && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted px-3 py-1.5 rounded">
                <Reply className="h-3 w-3" />
                Replying to <strong>{replyTo.name}</strong>
                <button onClick={() => setReplyTo(null)} className="ml-auto hover:text-foreground">×</button>
              </div>
            )}
            <Textarea
              placeholder={replyTo ? `Reply to ${replyTo.name}...` : 'Share your thoughts...'}
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="min-h-[100px] resize-none"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.ctrlKey) handleSubmit();
              }}
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Ctrl+Enter to submit</span>
              <Button size="sm" onClick={handleSubmit} disabled={!newComment.trim() || isSubmitting}>
                {isSubmitting ? 'Posting...' : replyTo ? 'Reply' : 'Comment'}
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-6 bg-muted/50 rounded-lg mb-8">
          <p className="text-sm text-muted-foreground">
            <Link href="/login" className="text-primary font-medium hover:underline">Login</Link> to join the conversation
          </p>
        </div>
      )}

      {/* Comments list */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-3">
              <Skeleton className="h-8 w-8 rounded-full flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </div>
          ))}
        </div>
      ) : comments.length === 0 ? (
        <div className="text-center py-10 text-muted-foreground">
          <p>No comments yet. Be the first to share your thoughts!</p>
        </div>
      ) : (
        <div className="space-y-6">
          {comments.map((comment) => (
            <CommentItem
              key={comment._id}
              comment={comment}
              blogId={blogId}
              onReply={(id, name) => setReplyTo({ id, name })}
              onDelete={handleDelete}
              onUpdate={handleUpdate}
            />
          ))}
        </div>
      )}
    </section>
  );
}
